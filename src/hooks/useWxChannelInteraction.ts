import { useMemoizedFn } from 'ahooks'
import { useState, useEffect } from 'react'
import { IPC_CHANNELS } from 'shared/ipcChannels'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { useToast } from './useToast'

export interface WxChannelMessage {
  msg_id: string
  nick_name: string
  content: string
  time: string
  online_count?: number // 在线人数
}

export interface ReplyPreview {
  id: string
  commentId: string
  replyContent: string
  replyFor: string
  time: string
}

interface WxChannelInteractionConfig {
  enabled: boolean
  autoReply: {
    enable: boolean
    rules: {
      keywords: string[]
      contents: string[]
    }[]
  }
  feedFish: {
    enable: boolean
    triggerText: string
    endpointUrl: string
    username?: string
    password?: string
  }
}

interface WxChannelInteractionState {
  isRunning: boolean
  isListening: 'waiting' | 'listening' | 'stopped' | 'error'
  messages: WxChannelMessage[]
  replies: ReplyPreview[]
  config: WxChannelInteractionConfig
}

interface WxChannelInteractionStore {
  state: WxChannelInteractionState
  setIsRunning: (isRunning: boolean) => void
  setIsListening: (status: 'waiting' | 'listening' | 'stopped' | 'error') => void
  addMessage: (message: WxChannelMessage) => void
  clearMessages: () => void
  addReply: (commentId: string, nickname: string, content: string) => void
  removeReply: (commentId: string) => void
  updateConfig: (config: Partial<WxChannelInteractionConfig>) => void
}

const DEFAULT_CONFIG: WxChannelInteractionConfig = {
  enabled: false,
  autoReply: {
    enable: false,
    rules: []
  },
  feedFish: {
    enable: false,
    triggerText: '666',
    endpointUrl: 'http://192.168.50.91:1880/endpoint/nodered'
  }
}

const useWxChannelInteractionStore = create<WxChannelInteractionStore>()(
  persist(
    immer((set) => ({
      state: {
        isRunning: false,
        isListening: 'stopped',
        messages: [],
        replies: [],
        config: DEFAULT_CONFIG
      },
      setIsRunning: (isRunning) => set((state) => {
        state.state.isRunning = isRunning
      }),
      setIsListening: (status) => set((state) => {
        state.state.isListening = status
      }),
      addMessage: (message) => set((state) => {
        // 限制消息数量，防止内存无限增长
        const MAX_MESSAGES = 500
        state.state.messages = [message, ...state.state.messages].slice(0, MAX_MESSAGES)
      }),
      clearMessages: () => set((state) => {
        state.state.messages = []
      }),
      addReply: (commentId, nickname, content) => set((state) => {
        // 限制回复数量
        const MAX_REPLIES = 500
        state.state.replies = [
          {
            id: crypto.randomUUID(),
            commentId,
            replyContent: content,
            replyFor: nickname,
            time: new Date().toISOString()
          },
          ...state.state.replies
        ].slice(0, MAX_REPLIES)
      }),
      removeReply: (commentId) => set((state) => {
        state.state.replies = state.state.replies.filter(
          (reply) => reply.commentId !== commentId
        )
      }),
      updateConfig: (config) => set((state) => {
        state.state.config = { ...state.state.config, ...config }
      })
    })),
    {
      name: 'wx-channel-interaction',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        state: {
          config: state.state.config
        }
      })
    }
  )
)

export function useWxChannelInteraction() {
  const store = useWxChannelInteractionStore()
  const { toast } = useToast()
  const [onlineCount, setOnlineCount] = useState(0)

  const { 
    isRunning, 
    isListening, 
    messages, 
    replies, 
    config 
  } = store.state

  // 启动消息监听器
  const startListening = useMemoizedFn(async () => {
    try {
      store.setIsListening('waiting')
      const result = await window.ipcRenderer.invoke(
        'tasks:autoReply:startCommentListener',
        {
          source: 'page',
          ws: { port: 8080 },
          platform: 'wxchannel' // 明确指定平台为微信视频号
        }
      )
      if (!result) throw new Error('监听评论失败')
      toast.success('监听评论成功')
      store.setIsListening('listening')
    } catch (error) {
      store.setIsListening('error')
      toast.error('监听评论失败')
      console.error('监听评论失败:', error)
    }
  })

  // 停止消息监听器
  const stopListening = useMemoizedFn(async () => {
    try {
      await window.ipcRenderer.invoke('tasks:autoReply:stopCommentListener')
      store.setIsListening('stopped')
      toast.success('已停止监听评论')
    } catch (error) {
      toast.error('停止监听评论失败')
      console.error('停止监听评论失败:', error)
    }
  })

  // 发送回复
  const sendReply = useMemoizedFn(async (content: string) => {
    try {
      await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.autoReply.sendReply,
        content
      )
      toast.success('回复发送成功')
      return true
    } catch (error) {
      toast.error('发送回复失败')
      console.error('发送回复失败:', error)
      return false
    }
  })

  // 处理关键字回复
  const handleKeywordReply = useMemoizedFn((message: WxChannelMessage) => {
    if (!config.autoReply.enable || !message.content) {
      return false
    }

    const rule = config.autoReply.rules.find(({ keywords }) =>
      keywords.some(kw => message.content.includes(kw))
    )

    if (rule && rule.contents.length > 0) {
      const randomIndex = Math.floor(Math.random() * rule.contents.length)
      const content = rule.contents[randomIndex]
      if (content) {
        // 替换用户名占位符
        const replyContent = content.replace(/{用户名}/g, message.nick_name)
        sendReply(replyContent)
        // 添加到回复列表
        store.addReply(message.msg_id, message.nick_name, replyContent)
        return true
      }
    }
    return false
  })

  // 处理喂鱼功能
  const handleFeedFish = useMemoizedFn(async (message: WxChannelMessage) => {
    if (!config.feedFish.enable || !message.content) {
      return false
    }

    if (message.content.includes(config.feedFish.triggerText)) {
      try {
        await window.ipcRenderer.invoke(
          IPC_CHANNELS.tasks.feedFish.manual
        )
        return true
      } catch (error) {
        console.error('喂鱼操作失败:', error)
        return false
      }
    }
    return false
  })

  // 处理新消息
  const handleNewMessage = useMemoizedFn((message: WxChannelMessage) => {
    // 更新在线人数
    if (message.online_count && message.online_count > 0) {
      setOnlineCount(message.online_count)
    }

    // 添加消息到列表
    store.addMessage(message)

    // 如果启用了自动回复，处理关键字回复
    if (isRunning) {
      handleKeywordReply(message)
    }

    // 如果启用了喂鱼功能，处理喂鱼
    if (config.feedFish.enable) {
      handleFeedFish(message)
    }
  })

  // 监听消息事件
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data)
        if (data && data.type === 'wxchannel_message') {
          handleNewMessage({
            msg_id: data.id || crypto.randomUUID(),
            nick_name: data.nick_name || '匿名用户',
            content: data.content || '',
            time: new Date().toLocaleTimeString(),
            online_count: data.online_count
          })
        }
      } catch (error) {
        console.error('处理消息失败:', error)
      }
    }

    window.addEventListener('message', handleMessage)
    return () => {
      window.removeEventListener('message', handleMessage)
    }
  }, [handleNewMessage])

  return {
    isRunning,
    isListening,
    messages,
    replies,
    config,
    onlineCount,
    startListening,
    stopListening,
    sendReply,
    clearMessages: store.clearMessages,
    setIsRunning: store.setIsRunning,
    updateConfig: store.updateConfig,
    removeReply: store.removeReply
  }
}