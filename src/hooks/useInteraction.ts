import { useMemoizedFn } from 'ahooks'
import { useAccounts } from './useAccounts'
import { useToast } from './useToast'
import { IPC_CHANNELS } from 'shared/ipcChannels'

export interface InteractionConfig {
  enabled: boolean
  interval: number
  messages: string[]
  randomOrder: boolean
}

export function useInteraction() {
  const { getCurrentAccount } = useAccounts()
  const { toast } = useToast()
  
  const activeAccount = getCurrentAccount()

  const setIsRunning = useMemoizedFn((running: boolean) => {
    // 这里可以添加状态管理逻辑，如果需要的话
    console.log('Interaction running state changed:', running)
  })

  const setConfig = useMemoizedFn((config: Partial<InteractionConfig>) => {
    // 这里可以添加配置保存逻辑，如果需要的话
    console.log('Interaction config updated:', config)
  })

  const startInteraction = useMemoizedFn(async (config: InteractionConfig) => {
    try {
      if (!activeAccount) {
        toast.error('请先选择账号')
        return false
      }

      const result = await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.interaction.start as any,
        config,
      )
      
      if (result) {
        setIsRunning(true)
        setConfig(config)
        toast.success('自动互动消息开始发送')
      } else {
        toast.error('启动互动功能失败')
      }
      return result
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
      return false
    }
  })

  const stopInteraction = useMemoizedFn(async () => {
    try {
      if (!activeAccount) {
        toast.error('请先选择账号')
        return false
      }

      const result = await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.interaction.stop as any
      )
      
      if (result) {
        setIsRunning(false)
        toast.success('自动互动消息已停止发送')
      } else {
        toast.error('停止互动功能失败')
      }
      return result
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
      return false
    }
  })

  const sendSingleMessage = useMemoizedFn(async (message: string) => {
    try {
      const result = await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.interaction.sendMessage as any,
        message,
      )
      
      if (result) {
        toast.success('单条互动消息已发送')
      } else {
        toast.error('发送单条互动消息时出错')
      }
      return result
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
      return false
    }
  })

  const getConfig = (): InteractionConfig | null => {
    // 这里可以添加从本地存储获取配置的逻辑
    // 暂时返回默认配置
    return {
      enabled: true,
      interval: 30000,
      messages: [],
      randomOrder: false,
    }
  }

  const isRunning = (): boolean => {
    // 这里可以添加从本地存储获取运行状态的逻辑
    // 暂时返回false
    return false
  }

  return {
    startInteraction,
    stopInteraction,
    sendSingleMessage,
    getConfig,
    isRunning,
  }
}