// Benchmark: binary node encode, large media payload vs small text.
// Usage: node --expose-gc bench.mjs <path-to-lib-dir>
const lib = process.argv[2]
const { encodeBinaryNode } = await import(`${lib}/WABinary/encode.js`)

const gc = globalThis.gc

const MB = 1024 * 1024
const media = Buffer.alloc(5 * MB, 7)

const bigNode = {
  tag: 'message',
  attrs: { to: '120363000000000000@g.us', id: 'ABCDEF0123456789', type: 'media' },
  content: [
    { tag: 'enc', attrs: {}, content: media },
    { tag: 'media', attrs: { url: 'https://mmg.whatsapp.net/x', directPath: '/v/t62' }, content: Buffer.alloc(64, 3) }
  ]
}

const textNode = {
  tag: 'message',
  attrs: { to: '6281234567890@s.whatsapp.net', id: 'ABCDEF0123456789', type: 'text' },
  content: [{ tag: 'body', attrs: {}, content: 'halo' }]
}

const heap = () => process.memoryUsage().heapUsed

// --- large media: allocation per encode + wall time
for (let i = 0; i < 3; i++) encodeBinaryNode(bigNode)
gc?.()
const ITER = 30
let peakRetained = 0
const tBig = process.hrtime.bigint()
for (let i = 0; i < ITER; i++) {
  const before = heap()
  const out = encodeBinaryNode(bigNode)
  const after = heap()
  peakRetained = Math.max(peakRetained, after - before)
  if (out.length !== encodeBinaryNode(bigNode).length) throw new Error('unstable output')
}
const bigMs = Number(process.hrtime.bigint() - tBig) / 1e6 / ITER

// --- small text: throughput
for (let i = 0; i < 2000; i++) encodeBinaryNode(textNode)
gc?.()
const heapBeforeSmall = heap()
const SMALL = 50_000
const tSmall = process.hrtime.bigint()
for (let i = 0; i < SMALL; i++) encodeBinaryNode(textNode)
const smallMs = Number(process.hrtime.bigint() - tSmall) / 1e6 / SMALL
const heapAfterSmall = heap()

console.log(
  JSON.stringify(
    {
      lib,
      bigMediaMsPerEncode: +bigMs.toFixed(3),
      bigMediaPeakHeapDeltaMB: +(peakRetained / MB).toFixed(1),
      smallTextMicrosPerEncode: +(smallMs * 1000).toFixed(2),
      smallTextOpsPerSec: Math.round(1000 / smallMs),
      smallTextHeapGrowthMB: +((heapAfterSmall - heapBeforeSmall) / MB).toFixed(1)
    },
    null,
    2
  )
)
