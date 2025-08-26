import { useMemoizedFn } from 'ahooks'
import { useToast } from './useToast'
import { IPC_CHANNELS } from 'shared/ipcChannels'

export interface FeedFishConfig {
  enabled: boolean
  triggerText: string
  endpointUrl: string
  username?: string
  password?: string
}

export function useFeedFish() {
  const { toast } = useToast()

  const manualFeedFish = useMemoizedFn(async () => {
    try {
      const result = await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.feedFish.manual as any
      )
      
      if (result) {
        toast.success('手动喂鱼已执行')
      } else {
        toast.error('手动喂鱼执行失败')
      }
      return result
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
      return false
    }
  })

  const autoFeedFish = useMemoizedFn(async (config: FeedFishConfig) => {
    try {
      const result = await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.feedFish.auto as any,
        config
      )
      
      if (result) {
        toast.success('自动喂鱼配置已更新')
      } else {
        toast.error('自动喂鱼配置更新失败')
      }
      return result
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
      return false
    }
  })

  const updateFeedFishConfig = useMemoizedFn(async (config: Partial<FeedFishConfig>) => {
    try {
      const result = await window.ipcRenderer.invoke(
        IPC_CHANNELS.tasks.feedFish.updateConfig as any,
        config
      )
      
      if (result) {
        toast.success('喂鱼配置已更新')
      } else {
        toast.error('喂鱼配置更新失败')
      }
      return result
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
      return false
    }
  })

  return {
    manualFeedFish,
    autoFeedFish,
    updateFeedFishConfig,
  }
}