import { IPC_CHANNELS } from 'shared/ipcChannels'
import { createLogger } from '#/logger'
import { typedIpcMainHandle } from '#/utils'
import { feedFishManager } from '#/tasks/feedFish'

const TASK_NAME = '喂鱼功能'

// IPC 处理程序
function setupIpcHandlers() {
  typedIpcMainHandle(
    IPC_CHANNELS.tasks.feedFish.manual,
    async () => {
      try {
        return await feedFishManager.executeFeedFish()
      } catch (error) {
        const logger = createLogger(TASK_NAME)
        logger.error('手动喂鱼失败:', error instanceof Error ? error.message : error)
        return false
      }
    }
  )

  typedIpcMainHandle(
    IPC_CHANNELS.tasks.feedFish.auto,
    async (_, config) => {
      try {
        feedFishManager.updateConfig(config)
        return true
      } catch (error) {
        const logger = createLogger(TASK_NAME)
        logger.error('自动喂鱼配置更新失败:', error instanceof Error ? error.message : error)
        return false
      }
    }
  )

  typedIpcMainHandle(
    IPC_CHANNELS.tasks.feedFish.updateConfig,
    async (_, config) => {
      try {
        feedFishManager.updateConfig(config)
        return true
      } catch (error) {
        const logger = createLogger(TASK_NAME)
        logger.error('喂鱼配置更新失败:', error instanceof Error ? error.message : error)
        return false
      }
    }
  )
}

export function setupFeedFishIpcHandlers() {
  setupIpcHandlers()
}
