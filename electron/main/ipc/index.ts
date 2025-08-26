import { setupAIChatIpcHandlers } from './aichat'
import { setupAppIpcHandlers } from './app'
import { setupAutoMessageIpcHandlers } from './autoMessage'
import { setupAutoPopUpIpcHandlers } from './autoPopUp'
import { setupAutoReplyIpcHandlers } from './autoReply'
import { setupBrowserIpcHandlers } from './browser'
import { setupFeedFishIpcHandlers } from './feedFish'
import { setupInteractionIpcHandlers } from './interaction'
import { setupLiveControlIpcHandlers } from './connection'

setupLiveControlIpcHandlers()
setupAIChatIpcHandlers()
setupAutoPopUpIpcHandlers()
setupAutoReplyIpcHandlers()
setupAutoMessageIpcHandlers()
setupFeedFishIpcHandlers()
setupInteractionIpcHandlers()
setupBrowserIpcHandlers()
setupAppIpcHandlers()
