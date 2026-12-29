import type { SignalKeyStoreWithTransaction } from '../Types/index.js';
import type { ILogger } from '../Utils/logger.js';
/** A username and the LID user it belongs to. */
export type UsernameMapping = {
    lid: string;
    username: string;
};
/**
 * Username to LID mapping, stored in the session key store.
 *
 * WhatsApp keeps this in `lid_display_name`, keyed by LID. Both directions are
 * stored so a username can be resolved to a LID and back without a USync
 * round trip. The reverse index is rebuilt on rename and on LID moves.
 */
export declare class UsernameMappingStore {
    private readonly mappingCache;
    private readonly keys;
    private readonly logger;
    constructor(keys: SignalKeyStoreWithTransaction, logger: ILogger);
    storeUsernameMappings(pairs: UsernameMapping[]): Promise<void>;
    getLIDsForUsernames(usernames: string[]): Promise<UsernameMapping[] | null>;
    getLIDForUsername(username: string): Promise<string | null>;
    getUsernamesForLIDs(lids: string[]): Promise<UsernameMapping[] | null>;
    getUsernameForLID(lid: string): Promise<string | null>;
    removeUsernameMappings(lids: string[]): Promise<void>;
    close(): void;
}
