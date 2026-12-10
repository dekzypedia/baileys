import { type BinaryNode, decodeBinaryNode, encodeBinaryNode } from '../../WABinary'

const media = Buffer.alloc(1024 * 1024, 7)

const bigNode: BinaryNode = {
	tag: 'message',
	attrs: { to: '120363000000000000@g.us', id: 'ABCDEF0123456789', type: 'media' },
	content: [
		{ tag: 'enc', attrs: {}, content: media },
		{ tag: 'media', attrs: { url: 'https://mmg.whatsapp.net/x', directPath: '/v/t62' } }
	]
}

const textNode: BinaryNode = {
	tag: 'message',
	attrs: { to: '6281234567890@s.whatsapp.net', id: 'ABCDEF0123456789', type: 'text' },
	content: [{ tag: 'body', attrs: {}, content: 'halo' }]
}

describe('encodeBinaryNode', () => {
	it('round-trips a 1 MB media payload byte for byte', async () => {
		const decoded = await decodeBinaryNode(encodeBinaryNode(bigNode))

		expect(decoded.tag).toBe('message')
		expect(decoded.attrs).toEqual(bigNode.attrs)
		const enc = (decoded.content as BinaryNode[])[0]!
		expect(Buffer.compare(enc.content as Buffer, media)).toBe(0)
	})

	it('gives the same bytes for repeated calls, including after a large stanza', () => {
		const first = encodeBinaryNode(textNode)
		encodeBinaryNode(bigNode)
		const second = encodeBinaryNode(textNode)

		expect(Buffer.compare(first, second)).toBe(0)
	})

	it('keeps the leading compression flag byte', () => {
		expect(encodeBinaryNode(textNode)[0]).toBe(0)
	})
})
