import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Settings2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useFeedFish } from '@/hooks/useFeedFish'
import { useToast } from '@/hooks/useToast'
import { CarbonChat } from '@/components/icons/carbon'
import { Title } from '@/components/common/Title'
import { TaskButton } from '@/components/common/TaskButton'
import { useWxChannelInteraction } from '@/hooks/useWxChannelInteraction'
import CommentList from '@/pages/Interaction/components/CommentList'
import PreviewList from '@/pages/Interaction/components/PreviewList'

export default function InteractionPage() {
  const navigate = useNavigate()
  const [triggerText, setTriggerText] = useState('666')
  const [endpointUrl, setEndpointUrl] = useState('http://192.168.50.91:1880/endpoint/nodered')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  
  const { manualFeedFish } = useFeedFish()
  const { toast } = useToast()
  
  const {
    isRunning,
    setIsRunning,
    isListening,
    startListening,
    stopListening,
    updateConfig,
    config
  } = useWxChannelInteraction()

  // 从配置中加载喂鱼设置
  useEffect(() => {
    if (config) {
      setTriggerText(config.feedFish.triggerText || '666')
      setEndpointUrl(config.feedFish.endpointUrl || 'http://192.168.50.91:1880/endpoint/nodered')
      setUsername(config.feedFish.username || '')
      setPassword(config.feedFish.password || '')
    }
  }, [config])

  // 处理自动回复开关
  const handleAutoReplyToggle = async () => {
    try {
      setIsRunning(!isRunning)
    } catch (error) {
      console.error('切换自动回复失败:', error)
    }
  }

  // 处理喂鱼配置更新
  const handleUpdateFeedFishConfig = async () => {
    updateConfig({
      feedFish: {
        enable: config.feedFish.enable,
        triggerText,
        endpointUrl,
        username,
        password
      }
    })
    toast.success('喂鱼配置已更新')
  }

  // 处理喂鱼开关
  const handleToggleFeedFish = (checked: boolean) => {
    updateConfig({
      feedFish: {
        ...config.feedFish,
        enable: checked
      }
    })
    toast.success(checked ? '自动喂鱼已启用' : '自动喂鱼已禁用')
  }

  // 手动喂鱼功能
  const handleManualFeedFish = async () => {
    await manualFeedFish()
  }

  return (
    <div className="container py-8 space-y-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <Title
              title="视频号互动"
              description="查看视频号弹幕并自动回复"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => navigate('/interaction/settings')}
              title="设置"
            >
              <Settings2 className="h-4 w-4" />
              <span>设置</span>
            </Button>
            <TaskButton
              isTaskRunning={isRunning}
              onStartStop={handleAutoReplyToggle}
              forbidden={false}
            />
          </div>
        </div>
      </div>

      {/* 评论和回复区域 */}
      <div className="grid grid-cols-2 gap-4">
        {/* 评论列表卡片 */}
        <CommentList 
          isListening={isListening === 'listening'} 
          startListening={startListening}
          stopListening={stopListening}
        />

        {/* 回复预览卡片 */}
        <PreviewList />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 喂鱼配置卡片 */}
        <Card>
          <CardHeader>
            <CardTitle>喂鱼配置</CardTitle>
            <CardDescription>
              配置自动喂鱼触发条件和API访问参数
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-feed-fish" className="flex flex-col gap-1">
                <span className="font-semibold">启用自动喂鱼</span>
                <span className="text-sm text-muted-foreground">
                  {config.feedFish.enable ? '自动喂鱼运行中' : '自动喂鱼已停止'}
                </span>
              </Label>
              <Switch
                id="auto-feed-fish"
                checked={config.feedFish.enable}
                onCheckedChange={handleToggleFeedFish}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="trigger-text">触发文本</Label>
              <Input
                id="trigger-text"
                value={triggerText}
                onChange={(e) => setTriggerText(e.target.value)}
                placeholder="请输入触发文本，如：666"
              />
              <p className="text-sm text-muted-foreground">
                视频号弹幕中出现此文本时自动触发喂鱼
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="endpoint-url">喂鱼API地址</Label>
              <Input
                id="endpoint-url"
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder="请输入喂鱼API地址"
              />
              <p className="text-sm text-muted-foreground">
                喂鱼操作将访问此URL
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">用户名</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名（可选）"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码（可选）"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleUpdateFeedFishConfig}
                variant="outline"
                className="flex-1"
              >
                保存配置
              </Button>
              <Button
                onClick={handleManualFeedFish}
                variant="default"
                className="flex-1"
              >
                手动测试喂鱼
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 自动回复配置卡片 */}
        <Card>
          <CardHeader>
            <CardTitle>自动回复配置</CardTitle>
            <CardDescription>
              配置关键词自动回复规则
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <Label htmlFor="auto-reply" className="flex flex-col gap-1">
                <span className="font-semibold">启用自动回复</span>
                <span className="text-sm text-muted-foreground">
                  {config.autoReply.enable ? '自动回复运行中' : '自动回复已停止'}
                </span>
              </Label>
              <Switch
                id="auto-reply"
                checked={config.autoReply.enable}
                onCheckedChange={(checked) => updateConfig({
                  autoReply: { ...config.autoReply, enable: checked }
                })}
              />
            </div>

            <div className="text-sm text-muted-foreground space-y-2">
              <p>• 当视频号弹幕中出现关键词时自动回复</p>
              <p>• 可以在设置中配置关键词和回复内容</p>
              <p>• 支持使用{'{用户名}'}作为用户名称占位符</p>
              <p>• 请确保视频号连接正常以接收弹幕消息</p>
            </div>
            
            <Button 
              onClick={() => navigate('/interaction/settings')}
              className="w-full mt-4"
            >
              配置关键词规则
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}