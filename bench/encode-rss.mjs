// Peak-RSS benchmark for a single large media stanza encode.
// Usage: node bench/encode-rss.mjs <path-to-lib-dir> [iterations]
const lib = process.argv[2]
const ITER = Number(process.argv[3] || 40)
const { encodeBinaryNode } = await import(`${lib}/WABinary/encode.js`)

const media = Buffer.alloc(5 * 1024 * 1024, 7)
const node = {
  tag: 'message',
  attrs: { to: '120363000000000000@g.us', id: 'ABCDEF0123456789', type: 'media' },
  content: [{ tag: 'enc', attrs: {}, content: media }]
}

const rssBefore = process.resourceUsage().maxRSS // KiB on Linux
for (let i = 0; i < ITER; i++) {
  const out = encodeBinaryNode(node)
  if (out.length < media.length) throw new Error('short output')
}

const rssAfter = process.resourceUsage().maxRSS
console.log(
  JSON.stringify(
    {
      lib,
      iterations: ITER,
      payloadMB: 5,
      maxRSSBeforeMB: +(rssBefore / 1024).toFixed(1),
      maxRSSAfterMB: +(rssAfter / 1024).toFixed(1),
      peakRSSDeltaMB: +((rssAfter - rssBefore) / 1024).toFixed(1)
    },
    null,
    2
  )
)
