import { motion } from 'framer-motion'
import { Pause, Play, RefreshCcw, Trash2, Users } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { useWxChannelInteraction, type WxChannelMessage } from '@/hooks/useWxChannelInteraction'
import { cn } from '@/lib/utils'

const MessageItem = ({
  message,
  isHighlighted,
}: {
  message: WxChannelMessage
  isHighlighted: boolean
}) => {
  const displayName = message.nick_name

  return (
    <div
      className={cn(
        'flex items-start gap-3 py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors',
        isHighlighted ? 'bg-blue-50 hover:bg-blue-100' : 'hover:bg-muted/50',
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm text-muted-foreground">
            {displayName}
          </span>
          <span className="text-xs text-muted-foreground ml-auto">
            {message.time}
          </span>
        </div>

        <div className="mt-0.5 text-sm">
          <p className="text-foreground">
            {message.content}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function CommentList({
  isListening,
  startListening,
  stopListening
}: {
  isListening: boolean
  startListening: () => void
  stopListening: () => void
}) {
  const { messages, clearMessages, onlineCount } = useWxChannelInteraction()
  const [highlightedCommentId, setHighlightedCommentId] = useState<string | null>(null)
  const [hideSystem, setHideSystem] = useState(false)

  const filteredMessages = useMemo(
    () => hideSystem 
      ? messages.filter(message => message.content.trim() !== '')
      : messages,
    [messages, hideSystem]
  )

  const userCommentOnlyId = useId()

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3 relative">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>弹幕列表</CardTitle>
            <CardDescription>实时显示视频号的弹幕内容</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span>{onlineCount || 0}</span>
            </Badge>
          </div>
        </div>
        <div className="flex items-center space-x-2 absolute right-4 top-4">
          {isListening ? (
            <Button
              variant="outline"
              size="sm"
              onClick={stopListening}
              className="flex items-center gap-1"
            >
              <Pause className="h-4 w-4" />
              停止监听
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={startListening}
              className="flex items-center gap-1"
            >
              <Play className="h-4 w-4" />
              开始监听
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={clearMessages}
            title="清空消息"
          >
            <Trash2 className="h-4 w-4" />
          </Button>

          {isListening && (
            <div className="flex items-center gap-2 ml-2">
              <Switch
                id={userCommentOnlyId}
                checked={hideSystem}
                onCheckedChange={setHideSystem}
              />
              <Label htmlFor={userCommentOnlyId}>隐藏系统消息</Label>
            </div>
          )}
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="p-0">
        <ScrollArea className="h-[400px]">
          <div className="py-2 space-y-0.5">
            {filteredMessages.length === 0 ? (
              <div className="flex items-center justify-center h-20 text-muted-foreground">
                {isListening
                  ? '暂无弹幕数据'
                  : '请点击"开始监听"按钮开始接收弹幕'}
              </div>
            ) : (
              filteredMessages.map(message => (
                <MessageItem
                  key={message.msg_id}
                  message={message}
                  isHighlighted={highlightedCommentId === message.msg_id}
                />
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}