import { IPC_CHANNELS } from 'shared/ipcChannels'
import { createLogger } from '#/logger'
import type { WebSocketService } from '#/services/WebSocketService'
import windowManager from '#/windowManager'
import { feedFishManager } from '#/tasks/feedFish'

export abstract class BaseMessageListener {
  protected logger: ReturnType<typeof createLogger>
  protected account: Account
  constructor(
    account: Account,
    taskName: string,
    protected wsService?: WebSocketService,
  ) {
    this.account = account
    this.logger = createLogger(`${taskName} @${account.name}`)
  }

  abstract start(): Promise<void>
  abstract stop(): void

  protected broadcastMessage(message: DouyinLiveMessage) {
    const comment: DouyinLiveMessage = {
      ...message,
      time: new Date().toLocaleTimeString(),
    }
    windowManager.send(IPC_CHANNELS.tasks.autoReply.showComment, {
      accountId: this.account.id,
      comment: comment,
    })

    this.wsService?.broadcast(comment)
    
    // 检查并触发自动喂鱼功能
    this.checkAndTriggerFeedFish(comment.content)
  }

  private async checkAndTriggerFeedFish(message: DouyinLiveMessage) {
    try {
      // 只处理评论类型的消息
      if (message.msg_type === 'comment' && 'content' in message) {
        await feedFishManager.checkAndTrigger(message.content)
      }
    } catch (error) {
      this.logger.error(
        '喂鱼功能触发失败:',
        error instanceof Error ? error.message : String(error),
      )
    }
  }
}
