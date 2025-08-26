import type { Page } from 'playwright'
import { IPC_CHANNELS } from 'shared/ipcChannels'
import { createLogger } from '#/logger'
import { LiveController } from '#/tasks/controller/LiveController'
import { sleep } from '#/utils'
import windowManager from '#/windowManager'
import type { BaseConfig } from './scheduler'
import { TaskScheduler } from './scheduler'

const TASK_NAME = '互动功能'

interface InteractionConfig extends BaseConfig {
  message: string
  interval: number
}

export class InteractionTask {
  private config: InteractionConfig
  private readonly scheduler: TaskScheduler
  private controller: LiveController
  private logger: ReturnType<typeof createLogger>
  private abortController = new AbortController()

  constructor(
    private readonly page: Page,
    private account: Account,
    userConfig: InteractionConfig,
  ) {
    this.logger = createLogger(`${TASK_NAME} @${account.name}`)
    this.validateConfig(userConfig)
    this.config = userConfig
    this.scheduler = this.createTaskScheduler()
    this.controller = new LiveController(
      page,
      this.logger,
      this.abortController.signal,
    )
  }

  private createTaskScheduler() {
    return new TaskScheduler(
      TASK_NAME,
      () => this.execute(),
      {
        interval: [this.config.interval, this.config.interval],
        onStart: () => this.logger.info('互动任务开始执行'),
        onStop: () => {
          this.logger.info('互动任务停止执行')
          this.abortController.abort()
        },
      },
      this.logger,
    )
  }

  private async execute() {
    try {
      await this.controller.sendMessage(this.config.message)
      this.logger.info(`发送互动消息: ${this.config.message}`)
    } catch (error) {
      this.logger.error(
        `发送互动消息失败: ${error instanceof Error ? error.message : String(error)}`,
      )
      throw error
    }
  }

  private validateConfig(userConfig: InteractionConfig) {
    if (!userConfig.message || userConfig.message.trim().length === 0) {
      throw new Error('互动消息不能为空')
    }

    if (userConfig.message.length > 100) {
      throw new Error('互动消息长度不能超过100个字符')
    }

    if (userConfig.interval < 5000) {
      throw new Error('互动间隔不能小于5秒')
    }

    if (userConfig.interval > 300000) {
      throw new Error('互动间隔不能超过5分钟')
    }

    this.logger.info('互动配置验证通过')
  }

  public start() {
    this.scheduler.start()
  }

  public stop() {
    this.scheduler.stop()
  }

  public updateConfig(newConfig: Partial<InteractionConfig>) {
    const config = { ...this.config, ...newConfig }
    this.validateConfig(config)
    this.config = config
  }

  public get isRunning() {
    return this.scheduler.isRunning
  }

  public static async sendInteraction(
    page: Page,
    message: string,
    account: Account,
  ) {
    const logger = createLogger(`单次互动 @${account.name}`)
    try {
      const controller = new LiveController(page, logger)
      await controller.sendMessage(message)
      logger.info(`发送单次互动消息: ${message}`)
      return true
    } catch (error) {
      logger.error(
        `发送单次互动消息失败: ${error instanceof Error ? error.message : String(error)}`,
      )
      return false
    }
  }
}