import type { Page } from 'playwright'
import { contextManager } from '#/managers/BrowserContextManager'
import { WebSocketService } from '#/services/WebSocketService'
import { isDev, isMockTest } from '#/utils'
import type { AutoReplyConfig } from '.'
import { CompassAdapter } from './adapters/DouyinCompassAdapter'
import { ControlPanelAdapter } from './adapters/DouyinControlPanelAdapter'
import { LocalTestAdapter } from './adapters/LocalTestAdapter'
import { WxChannelControlPanelAdapter } from './adapters/WxChannelControlPanelAdapter'
import { WxChannelMerlinAdapter } from './adapters/WxChannelMerlinAdapter'
import type { BaseMessageListener } from './BaseMessageListener'

export class AutoReplyManager {
  private listener: BaseMessageListener | null = null
  private wsService: WebSocketService | undefined
  public isRunning = false

  constructor(
    private page: Page,
    private account: Account,
    private config: AutoReplyConfig,
  ) {}

  async start() {
    if (this.config.ws) {
      this.wsService = new WebSocketService()
      // 启动 WebSocket 服务
      this.wsService.start(this.config.ws.port)
    }

    // 获取当前平台信息
    const context = contextManager.getCurrentContext()
    const platform = context.platform
    console.log('当前平台:', platform) // 调试日志

    if (isDev() && isMockTest()) {
      this.listener = new LocalTestAdapter(this.account, this.wsService)
      console.log('使用本地测试适配器') // 调试日志
    } else if (this.config.source === 'control') {
      // 根据平台选择不同的适配器
      if (platform === 'wxchannel') {
        // 对于视频号平台，直接使用Merlin适配器（msg接口已不可用）
        this.listener = new WxChannelMerlinAdapter(
          this.account,
          '视频号Merlin监听',
          this.wsService,
        )
        console.log('使用视频号Merlin适配器')
      } else {
        this.listener = new ControlPanelAdapter(
          this.page,
          this.account,
          this.wsService,
        )
        console.log('使用默认控制面板适配器') // 调试日志
      }
    } else if (this.config.source === 'compass') {
      this.listener = new CompassAdapter(
        this.page,
        this.account,
        this.wsService,
      )
      console.log('使用罗盘适配器') // 调试日志
    }

    await this.listener?.start()

    this.isRunning = true
  }

  stop() {
    this.listener?.stop()
    this.wsService?.stop()
    this.isRunning = false
    this.listener = null
  }

  updateConfig() {
    // 保持接口兼容性
  }
}
