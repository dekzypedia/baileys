import { decodeMessageNode } from '../../Utils/decode-wa-message'

const ME_ID = '628111@s.whatsapp.net'
const ME_LID = '111@lid'

const decodeKey = (attrs: Record<string, string>) =>
	decodeMessageNode({ tag: 'message', attrs: { t: '1700000000', ...attrs }, content: [] }, ME_ID, ME_LID).fullMessage
		.key

describe('decodeMessageNode username', () => {
	it('reads the sender username on an incoming one-to-one message', () => {
		const key = decodeKey({ id: 'U1', from: '999@lid', username: 'alice' })

		expect(key.remoteJid).toBe('999@lid')
		expect(key.remoteJidUsername).toBe('alice')
	})

	it('reads the peer username on an outgoing message', () => {
		const key = decodeKey({
			id: 'U2',
			from: ME_ID,
			recipient: '999@lid',
			username: 'me',
			peer_recipient_username: 'alice'
		})

		expect(key.fromMe).toBe(true)
		expect(key.remoteJidUsername).toBe('alice')
	})

	it('does not use our own username when an outgoing message has no peer username', () => {
		const key = decodeKey({ id: 'U3', from: ME_ID, recipient: '999@lid', username: 'me' })

		expect(key.remoteJidUsername).toBeUndefined()
	})

	it('keeps the group participant username and leaves remoteJidUsername empty', () => {
		const key = decodeKey({
			id: 'U4',
			from: '123@g.us',
			participant: '999@lid',
			participant_username: 'alice',
			username: 'ignored'
		})

		expect(key.remoteJidUsername).toBeUndefined()
		expect(key.participantUsername).toBe('alice')
	})
})
