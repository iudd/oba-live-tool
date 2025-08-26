import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useFeedFish } from '@/hooks/useFeedFish'
import { useToast } from '@/hooks/useToast'
import { CarbonChat } from '@/components/icons/carbon'
import MessageList from './components/MessageList'

export default function InteractionPage() {
  const [triggerText, setTriggerText] = useState('666')
  const [endpointUrl, setEndpointUrl] = useState('http://192.168.50.91:1880/endpoint/nodered')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  
  const { manualFeedFish, autoFeedFish } = useFeedFish()
  const { toast } = useToast()

  // 自动连接互动喂鱼功能
  const [autoFeedFishEnabled, setAutoFeedFishEnabled] = useState(false)
  
  const handleToggleAutoFeedFish = async (checked: boolean) => {
    setAutoFeedFishEnabled(checked)
    if (checked) {
      await autoFeedFish({
        enabled: true,
        triggerText: triggerText,
        endpointUrl: endpointUrl,
        username: username,
        password: password
      })
      toast.success('自动喂鱼已启用')
    } else {
      toast.success('自动喂鱼已禁用')
    }
  }

  // 手动喂鱼功能
  const handleManualFeedFish = async () => {
    await manualFeedFish()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <CarbonChat className="w-8 h-8" />
        <h1 className="text-3xl font-bold">互动喂鱼功能</h1>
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
                  {autoFeedFishEnabled ? '自动喂鱼运行中' : '自动喂鱼已停止'}
                </span>
              </Label>
              <Switch
                id="auto-feed-fish"
                checked={autoFeedFishEnabled}
                onCheckedChange={handleToggleAutoFeedFish}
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

            <Button
              onClick={handleManualFeedFish}
              variant="default"
              className="w-full"
            >
              手动测试喂鱼
            </Button>
          </CardContent>
        </Card>

        {/* 弹幕消息卡片 */}
        <MessageList />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>状态信息</CardTitle>
          <CardDescription>
            喂鱼功能运行状态和触发记录
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground space-y-2">
            <p>• 自动喂鱼功能已集成到弹幕监听系统</p>
            <p>• 当视频号弹幕中出现触发文本时自动执行喂鱼</p>
            <p>• 手动测试按钮可用于验证API连接和认证配置</p>
            <p>• 请确保视频号连接正常以接收弹幕消息</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}