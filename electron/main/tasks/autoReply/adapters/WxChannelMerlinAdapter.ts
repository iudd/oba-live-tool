import { createLogger } from '#/logger'
import type { WebSocketService } from '#/services/WebSocketService'
import { BaseMessageListener } from '../BaseMessageListener'

export class WxChannelMerlinAdapter extends BaseMessageListener {
  private msgPollingInterval: NodeJS.Timeout | null = null
  private readonly MERLIN_API_URL =
    'https://channels.weixin.qq.com/cgi-bin/mmfinderassistant-bin/helper/hepler_merlin_mmdata'

  constructor(
    account: Account,
    taskName?: string,
    wsService?: WebSocketService,
  ) {
    super(account, taskName || '视频号Merlin监听', wsService)
  }

  async start(): Promise<void> {
    this.logger.info('开始监听视频号Merlin接口')
    this.setupMsgPolling()
  }

  stop(): void {
    if (this.msgPollingInterval) {
      clearInterval(this.msgPollingInterval as NodeJS.Timeout)
      this.msgPollingInterval = null
    }
    this.logger.info('停止监听视频号Merlin接口')
  }

  // 设置Merlin接口轮询
  private setupMsgPolling() {
    this.msgPollingInterval = setInterval(async () => {
      try {
        const rid = this.generateRid()
        const url = `${this.MERLIN_API_URL}?_rid=${rid}&_pageUrl=${encodeURIComponent('https://channels.weixin.qq.com/platform/')}`

        const response = await fetch(url, {
          credentials: 'include',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data = await response.json()

        // 调试日志：输出完整的API响应
        this.logger.debug('Merlin接口响应:', JSON.stringify(data, null, 2))

        // 处理Merlin接口返回的数据
        if (data.errCode === 0 && data.data) {
          this.logger.info('Merlin API调用成功')
          // 根据实际API响应结构处理消息
          this.processMerlinData(data.data)
        } else {
          this.logger.warn('Merlin接口返回错误:', data.errMsg)
        }
      } catch (error) {
        this.logger.error('Merlin接口轮询失败:', error)
      }
    }, 3000) // 3秒轮询一次
  }

  // 生成随机的rid
  private generateRid(): string {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    )
  }

  // 处理Merlin接口数据
  private processMerlinData(data: any) {
    try {
      // 根据实际API响应结构处理消息
      // 从您提供的响应看，消息在data.msgList中
      if (data.msgList && Array.isArray(data.msgList)) {
        this.logger.info(`从Merlin接口收到 ${data.msgList.length} 条消息`)
        data.msgList.forEach((msg: any) => {
          this.processWxChannelMessage(msg)
        })
      } else {
        this.logger.debug(
          'Merlin接口返回数据格式:',
          JSON.stringify(data, null, 2),
        )
      }
    } catch (error) {
      this.logger.error('处理Merlin数据失败:', error)
    }
  }

  // 处理视频号消息（复用原有逻辑）
  private processWxChannelMessage(data: any) {
    try {
      // 根据测试脚本，视频号消息格式包含 type=1 表示评论消息
      if (data && data.type === 1 && data.content) {
        const commentData: WxChannelLiveMessage = {
          msg_id: data.clientMsgId || data.seq || Date.now().toString(),
          nick_name:
            data.nickname ||
            data.finderLiveContact?.contact?.nickname ||
            '未知用户',
          content: data.content,
          msg_type: 'wxchannel_comment',
          time: new Date().toLocaleTimeString(),
          user_id: data.username || data.finderLiveContact?.contact?.username,
          avatar_url: data.headUrl || data.finderLiveContact?.contact?.headUrl,
        }

        this.logger.info('从Merlin接口收到视频号评论消息:', {
          nickname: commentData.nick_name,
          content: commentData.content,
          msg_id: commentData.msg_id,
        })
        this.broadcastMessage(commentData)
      } else {
        // 调试日志：输出无法处理的消息格式
        this.logger.debug('无法处理的消息格式:', JSON.stringify(data, null, 2))
      }
    } catch (error) {
      this.logger.error('处理视频号消息失败:', error)
    }
  }
}
