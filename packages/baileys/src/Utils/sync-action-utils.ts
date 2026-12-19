import { proto } from 'protococktail'
import type { BaileysEventMap, Contact } from '../Types'
import { isLidUser, isPnUser } from '../WABinary'
import type { ILogger } from './logger'

export type ContactsUpsertResult = {
	event: 'contacts.upsert'
	data: Contact[]
}

export type LidMappingUpdateResult = {
	event: 'lid-mapping.update'
	data: BaileysEventMap['lid-mapping.update']
}

export type UsernameMappingUpdateResult = {
	event: 'username-mapping.update'
	data: BaileysEventMap['username-mapping.update']
}

export type SyncActionResult = ContactsUpsertResult | LidMappingUpdateResult | UsernameMappingUpdateResult

/**
 * Process contactAction and return events to emit.
 * Pure function - no side effects.
 */
export const processContactAction = (
	action: proto.SyncActionValue.IContactAction,
	id: string | undefined,
	logger?: ILogger
): SyncActionResult[] => {
	const results: SyncActionResult[] = []

	if (!id) {
		logger?.warn(
			{ hasFullName: !!action.fullName, hasLidJid: !!action.lidJid, hasPnJid: !!action.pnJid },
			'contactAction sync: missing id in index'
		)
		return results
	}

	const lidJid = action.lidJid
	const idIsPn = isPnUser(id)
	// PN is in index[1], not in contactAction.pnJid which is usually null
	const phoneNumber = idIsPn ? id : action.pnJid || undefined

	// Always emit contacts.upsert
	results.push({
		event: 'contacts.upsert',
		data: [
			{
				id,
				name: action.fullName || action.firstName || action.username || undefined,
				username: action.username || undefined,
				lid: lidJid || undefined,
				phoneNumber
			}
		]
	})

	// Emit lid-mapping.update if we have valid LID-PN pair
	if (lidJid && isLidUser(lidJid) && idIsPn) {
		results.push({
			event: 'lid-mapping.update',
			data: { lid: lidJid, pn: id }
		})
	}

	// The username belongs to whichever side of the pair is a LID
	const usernameLid = isLidUser(id) ? id : lidJid && isLidUser(lidJid) ? lidJid : null
	if (usernameLid && action.username) {
		results.push({
			event: 'username-mapping.update',
			data: { lid: usernameLid, username: action.username }
		})
	}

	return results
}

interface ContactEventSink {
	emit(event: 'contacts.upsert', data: ContactsUpsertResult['data']): boolean
	emit(event: 'lid-mapping.update', data: LidMappingUpdateResult['data']): boolean
	emit(event: 'username-mapping.update', data: UsernameMappingUpdateResult['data']): boolean
}

export const emitSyncActionResults = (ev: ContactEventSink, results: SyncActionResult[]): void => {
	for (const result of results) {
		if (result.event === 'contacts.upsert') {
			ev.emit('contacts.upsert', result.data)
		} else if (result.event === 'username-mapping.update') {
			ev.emit('username-mapping.update', result.data)
		} else {
			ev.emit('lid-mapping.update', result.data)
		}
	}
}
