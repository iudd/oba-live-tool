import { useMemoizedFn } from 'ahooks'
import { useEffect, useState } from 'react'
import { IPC_CHANNELS } from 'shared/ipcChannels'
import { useToast } from './useToast'

export interface Message {
  msg_id: string
  msg_type: string
  content: string
  nick_name: string
  time: string
}

export function useMessageListener() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isListening, setIsListening] = useState(false)
  const { toast } = useToast()

  // 监听弹幕消息
  useEffect(() => {
    const handleNewMessage = (data: { comment: any; accountId: string }) => {
      const newMessage = {
        msg_id: data.comment.msg_id,
        msg_type: data.comment.msg_type,
        content: 'content' in data.comment ? data.comment.content : '',
        nick_name: data.comment.nick_name,
        time: new Date().toLocaleTimeString()
      }
      setMessages(prev => [newMessage, ...prev].slice(0, 100)) // 只保留最近100条
    }

    // on 方法返回一个清理函数
    const cleanup = window.ipcRenderer.on(IPC_CHANNELS.tasks.autoReply.showComment, handleNewMessage)

    return cleanup
  }, [])

  // 开始监听弹幕
  const startListening = useMemoizedFn(async () => {
    try {
      const result = await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.autoReply.startCommentListener,
        {
          source: 'control',
          ws: { port: 8080 }
        }
      )
      if (result) {
        setIsListening(true)
        toast.success('开始监听弹幕消息')
      } else {
        toast.error('开始监听失败')
      }
    } catch (error) {
      toast.error('开始监听失败')
    }
  })

  // 停止监听弹幕
  const stopListening = useMemoizedFn(async () => {
    try {
      await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.autoReply.stopCommentListener
      )
      setIsListening(false)
      toast.success('停止监听弹幕消息')
    } catch (error) {
      toast.error('停止监听失败')
    }
  })

  // 清空消息
  const clearMessages = useMemoizedFn(() => {
    setMessages([])
  })

  return {
    messages,
    isListening,
    startListening,
    stopListening,
    clearMessages
  }
}