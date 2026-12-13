import { jest } from '@jest/globals'
import P from 'pino'
import { UsernameMappingStore } from '../../Signal/username-mapping'
import type { SignalKeyStoreWithTransaction } from '../../Types'

const logger = P({ level: 'silent' })

/** In-memory stand-in for the session key store, keyed like the real one. */
const makeKeyStore = () => {
	const data = new Map<string, unknown>()

	const keys: jest.Mocked<SignalKeyStoreWithTransaction> = {
		get: jest.fn(async (type: string, ids: string[]) => {
			const result: { [id: string]: any } = {}
			for (const id of ids) {
				const value = data.get(`${type}:${id}`)
				if (value !== undefined) result[id] = value
			}

			return result
		}),
		set: jest.fn(async (updates: { [type: string]: { [id: string]: unknown } }) => {
			for (const [type, entries] of Object.entries(updates)) {
				for (const [id, value] of Object.entries(entries)) {
					const key = `${type}:${id}`
					if (value === null) {
						data.delete(key)
					} else {
						data.set(key, value)
					}
				}
			}
		}),
		transaction: jest.fn(async (work: () => any) => await work()),
		isInTransaction: jest.fn(() => false)
	}

	return { data, keys }
}

describe('UsernameMappingStore', () => {
	it('stores a mapping and resolves it in both directions', async () => {
		const { keys } = makeKeyStore()
		const store = new UsernameMappingStore(keys, logger)

		await store.storeUsernameMappings([{ lid: '123:4@lid', username: '@Alice' }])

		expect(await store.getLIDForUsername('alice')).toBe('123@lid')
		expect(await store.getUsernameForLID('123:4@lid')).toBe('Alice')
		expect(await store.getUsernameForLID('999@lid')).toBeNull()
	})

	it('reads mappings back through a new store instance', async () => {
		const { keys } = makeKeyStore()
		await new UsernameMappingStore(keys, logger).storeUsernameMappings([{ lid: '123@lid', username: 'Alice' }])

		const second = new UsernameMappingStore(keys, logger)
		expect(await second.getLIDForUsername('alice')).toBe('123@lid')
		expect(await second.getUsernamesForLIDs(['123@lid'])).toEqual([{ lid: '123@lid', username: 'Alice' }])
	})

	it('drops the old username when it changes', async () => {
		const { keys } = makeKeyStore()
		const store = new UsernameMappingStore(keys, logger)
		await store.storeUsernameMappings([{ lid: '123@lid', username: 'alice' }])
		await store.storeUsernameMappings([{ lid: '123@lid', username: 'alice_new' }])

		expect(await store.getLIDForUsername('alice')).toBeNull()
		expect(await store.getLIDForUsername('alice_new')).toBe('123@lid')
		expect(await store.getUsernameForLID('123@lid')).toBe('alice_new')
	})

	it('moves the username to the new LID', async () => {
		const { keys } = makeKeyStore()
		const store = new UsernameMappingStore(keys, logger)
		await store.storeUsernameMappings([{ lid: '123@lid', username: 'alice' }])
		await store.storeUsernameMappings([{ lid: '456@lid', username: 'alice' }])

		expect(await store.getLIDForUsername('alice')).toBe('456@lid')
		expect(await store.getUsernameForLID('123@lid')).toBeNull()
	})

	it('handles batch lookups in both directions', async () => {
		const { keys } = makeKeyStore()
		const store = new UsernameMappingStore(keys, logger)
		await store.storeUsernameMappings([
			{ lid: '1@lid', username: 'carol' },
			{ lid: '2@lid', username: 'dave' }
		])

		expect(await store.getLIDsForUsernames(['carol', 'missing', 'dave'])).toEqual([
			{ lid: '1@lid', username: 'carol' },
			{ lid: '2@lid', username: 'dave' }
		])
		expect(await store.getUsernamesForLIDs(['1@lid', '2@lid', '3@lid'])).toEqual([
			{ lid: '1@lid', username: 'carol' },
			{ lid: '2@lid', username: 'dave' }
		])
	})

	it('removes a mapping by LID', async () => {
		const { keys } = makeKeyStore()
		const store = new UsernameMappingStore(keys, logger)
		await store.storeUsernameMappings([{ lid: '456@lid', username: 'alice' }])
		await store.removeUsernameMappings(['456:2@lid'])

		expect(await store.getLIDForUsername('alice')).toBeNull()
		expect(await store.getUsernameForLID('456@lid')).toBeNull()
	})

	it('rejects a pair without a LID', async () => {
		const { keys } = makeKeyStore()
		const store = new UsernameMappingStore(keys, logger)
		await store.storeUsernameMappings([{ lid: '628123@s.whatsapp.net', username: 'alice' }])

		expect(await store.getLIDForUsername('alice')).toBeNull()
	})
})
