import { IPC_CHANNELS } from 'shared/ipcChannels'
import { createLogger } from '#/logger'
import { typedIpcMainHandle } from '#/utils'
import * as http from 'node:http'
import * as https from 'node:https'

export interface FeedFishConfig {
  enabled: boolean
  triggerText: string
  endpointUrl: string
  username?: string
  password?: string
}

const TASK_NAME = '喂鱼功能'
const DEFAULT_CONFIG: FeedFishConfig = {
  enabled: false,
  triggerText: '666',
  endpointUrl: 'http://192.168.50.91:1880/endpoint/nodered'
}

class FeedFishManager {
  private config: FeedFishConfig = DEFAULT_CONFIG
  private logger = createLogger(TASK_NAME)

  constructor() {
    this.loadConfig()
  }

  private loadConfig() {
    // 这里可以从本地存储加载配置
    // 暂时使用默认配置
    this.config = { ...DEFAULT_CONFIG }
  }

  private saveConfig() {
    // 这里可以保存配置到本地存储
    this.logger.info('喂鱼配置已保存')
  }

  public async executeFeedFish(): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        this.logger.info(`执行喂鱼操作，访问URL: ${this.config.endpointUrl}`)
        
        const url = new URL(this.config.endpointUrl)
        const isHttps = url.protocol === 'https:'
        const httpModule = isHttps ? https : http
        
        // 准备请求选项
        const options: https.RequestOptions = {
          hostname: url.hostname,
          port: url.port,
          path: url.pathname + url.search,
          method: 'GET',
          timeout: 5000
        }
        
        // 添加基本认证头
        if (this.config.username && this.config.password) {
          const auth = Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')
          options.headers = {
            'Authorization': `Basic ${auth}`
          }
          this.logger.info('使用基本认证访问喂鱼接口')
        }
        
        const req = httpModule.request(options, (res) => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            this.logger.success('喂鱼操作执行成功')
            resolve(true)
          } else {
            this.logger.error(`喂鱼操作失败，HTTP状态码: ${res.statusCode}`)
            resolve(false)
          }
          res.resume() // 消耗响应数据以释放连接
        })
        
        req.on('error', (error) => {
          this.logger.error(`喂鱼操作异常: ${error.message}`)
          resolve(false)
        })
        
        req.setTimeout(5000, () => {
          this.logger.error('喂鱼操作超时')
          req.destroy()
          resolve(false)
        })
        
        req.end() // 发送请求
        
      } catch (error) {
        this.logger.error(`喂鱼操作异常: ${error instanceof Error ? error.message : String(error)}`)
        resolve(false)
      }
    })
  }

  public async checkAndTrigger(message: string): Promise<boolean> {
    if (!this.config.enabled) {
      return false
    }

    if (message.includes(this.config.triggerText)) {
      this.logger.info(`检测到触发文本 "${this.config.triggerText}"，执行自动喂鱼`)
      return await this.executeFeedFish()
    }

    return false
  }

  public updateConfig(newConfig: Partial<FeedFishConfig>) {
    this.config = { ...this.config, ...newConfig }
    this.saveConfig()
    this.logger.info('喂鱼配置已更新')
  }

  public getConfig(): FeedFishConfig {
    return { ...this.config }
  }
}

// 全局实例
export const feedFishManager = new FeedFishManager()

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
    async (_, config: FeedFishConfig) => {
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
    async (_, config: Partial<FeedFishConfig>) => {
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