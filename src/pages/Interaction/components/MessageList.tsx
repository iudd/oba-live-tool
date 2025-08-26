import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Play, Pause, Trash2 } from 'lucide-react'
import { useMessageListener, type Message } from '@/hooks/useMessageListener'

const MessageItem = ({ message }: { message: Message }) => {
  return (
    <div className="flex items-start gap-3 py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm text-muted-foreground">
            {message.nick_name}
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

export default function MessageList() {
  const { messages, isListening, startListening, stopListening, clearMessages } = useMessageListener()

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>弹幕消息</CardTitle>
            <CardDescription>实时显示视频号弹幕内容</CardDescription>
          </div>
          <div className="flex items-center gap-2">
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
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[300px]">
          <div className="py-2 space-y-0.5">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-20 text-muted-foreground">
                {isListening ? '暂无弹幕消息' : '请点击"开始监听"按钮开始接收弹幕'}
              </div>
            ) : (
              messages.map(message => (
                <MessageItem
                  key={message.msg_id}
                  message={message}
                />
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}