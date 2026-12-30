import upstreamMakeWASocket from 'baileys-upstream';
import { createXavvSocket } from './Utils/create-socket.js';

/**
 * Create a Xavv socket with Baileys API compatibility.
 */
export function makeXavvSocket(options = {}) {
  return createXavvSocket(options, upstreamMakeWASocket);
}

export const makeWASocket = makeXavvSocket;

export { upstreamMakeWASocket as makeBaileysSocket };

export * from 'baileys-upstream';

export { DEFAULT_CONNECTION_CONFIG } from './Defaults/index.js';

export { proto, waproto } from '../WAProto/index.js';

export {
  normalizePhoneNumber,
  isValidPhoneNumber
} from './Utils/phone.js';

export default makeXavvSocket;

export {
  sendXavvReplyButtons,
  sendXavvInteractive,
  sendXavvList,
  sendXavvPoll
} from './Utils/rich.js';
export { sendXavvMessage } from './Utils/safe-send.js';

export { smsg } from './Utils/smsg.js';

export { sendRichMessage } from './Utils/rich.js';

export { sendQuickReplyButtons, sendUrlButton, sendCallButton, sendCopyButton } from './Utils/rich.js';

export { sendReminderButton, sendMixedButtons } from './Utils/extra-buttons.js';

export { sendList, sendTable, sendCodeBlock } from './Utils/format.js';

export { sendInteractiveMessage } from './Utils/rich.js';

export { renderLatex, sendLatex, sendLatexImage, sendLatexInlineImage } from './Utils/latex.js';
export { sendLinkPreview } from './Utils/link-preview.js';
export { downloadAndSaveMediaMessage } from './Utils/media.js';
export { captureUnifiedResponse } from './Utils/capture.js';
export { sendRichResponse } from './Utils/rich-response.js';
export { sendUnifiedResponse } from './Utils/send.js';
