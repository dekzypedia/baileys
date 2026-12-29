import { proto } from 'protococktail';
export type AIRichTagCardOptions = {
    /** heading rendered above the response body; falls back to botName */
    title?: string;
    text: string;
    footer?: string;
    /** bot name used when title is omitted */
    botName?: string;
    /** bot jid reported as the invoker of the rich response */
    botJid?: string;
    forwardingScore?: number;
    modelName?: string;
};
/**
 * Builds the WhatsApp AI rich-response envelope used by the current WAProto.
 * The client decides how/if this envelope is rendered; this helper does not
 * pretend to force a particular WhatsApp UI.
 */
export declare function buildAIRichTagCard(options: AIRichTagCardOptions): proto.IMessage;
export declare function buildAIRichTagCardMessage(options: AIRichTagCardOptions): proto.Message;
