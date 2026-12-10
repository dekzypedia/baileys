// Soak: encode + decode round trips and retry-cache churn, heap sampled with GC.
// Usage: node --expose-gc bench/soak.mjs <path-to-lib-dir> [iterations]
const lib = process.argv[2]
const ITER = Number(process.argv[3] || 100000)
const { encodeBinaryNode } = await import(`${lib}/WABinary/encode.js`)
const { decodeBinaryNode } = await import(`${lib}/WABinary/decode.js`)
const { MessageRetryManager } = await import(`${lib}/Utils/message-retry-manager.js`)

const gc = globalThis.gc
const MB = 1024 * 1024

const node = {
  tag: 'message',
  attrs: { to: '6281234567890@s.whatsapp.net', id: 'ABCDEF0123456789', type: 'text' },
  content: [{ tag: 'body', attrs: {}, content: 'halo dari soak test' }]
}

const logger = { level: 'silent', trace() {}, debug() {}, info() {}, warn() {}, error() {}, child() { return this } }
const retry = new MessageRetryManager(logger, 5, { maxMessages: 256 })

const sample = () => {
  gc?.()
  return process.memoryUsage().heapUsed / MB
}

const start = sample()
const startHandles = process.getActiveResourcesInfo().length
let checkpoints = []

for (let i = 0; i < ITER; i++) {
  const buf = encodeBinaryNode(node)
  await decodeBinaryNode(buf)
  retry.addRecentMessage('6281234567890@s.whatsapp.net', `MSG${i}`, { conversation: 'x' })
  retry.getRecentMessage('6281234567890@s.whatsapp.net', `MSG${i - 100}`)
  if (i % 10000 === 0) {
    checkpoints.push({ iteration: i, heapMB: +sample().toFixed(1) })
  }
}

const end = sample()
const endHandles = process.getActiveResourcesInfo().length
console.log(
  JSON.stringify(
    {
      iterations: ITER,
      heapStartMB: +start.toFixed(1),
      heapEndMB: +end.toFixed(1),
      heapGrowthMB: +(end - start).toFixed(1),
      activeResourcesStart: startHandles,
      activeResourcesEnd: endHandles,
      checkpoints
    },
    null,
    2
  )
)
