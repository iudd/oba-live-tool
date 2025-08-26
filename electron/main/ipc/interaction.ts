import { IPC_CHANNELS } from 'shared/ipcChannels'
import { createLogger } from '#/logger'
import { accountManager } from '#/managers/AccountManager'
import { contextManager } from '#/managers/BrowserContextManager'
import { taskManager } from '#/managers/TaskManager'
import { InteractionTask } from '#/tasks/interaction'
import { typedIpcMainHandle } from '#/utils'

const TASK_NAME = '互动功能'

// IPC 处理程序
function setupIpcHandlers() {
  typedIpcMainHandle(
    IPC_CHANNELS.tasks.interaction.start,
    async (_, config) => {
      try {
        taskManager.register(
          TASK_NAME,
          (page, account) => new InteractionTask(page, account, config),
        )
        taskManager.startTask(TASK_NAME)
        return true
      } catch (error) {
        const logger = createLogger(
          `${TASK_NAME} @${accountManager.getActiveAccount().name}`,
        )
        logger.error(
          '启动互动功能失败:',
          error instanceof Error ? error.message : error,
        )
        return false
      }
    },
  )

  typedIpcMainHandle(IPC_CHANNELS.tasks.interaction.stop, async () => {
    taskManager.stopTask(TASK_NAME)
    return true
  })

  typedIpcMainHandle(
    IPC_CHANNELS.tasks.interaction.sendMessage,
    async (_, message) => {
      const page = contextManager.getCurrentContext().page
      return InteractionTask.sendInteraction(
        page,
        message,
        accountManager.getActiveAccount(),
      )
    },
  )
}

export function setupInteractionIpcHandlers() {
  setupIpcHandlers()
}