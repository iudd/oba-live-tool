import { SendHorizontalIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { useWxChannelInteraction } from '@/hooks/useWxChannelInteraction'
import { useState } from 'react'

export default function PreviewList() {
  const { replies, messages, sendReply, removeReply } = useWxChannelInteraction()
  const [highlightedCommentId, setHighlightedCommentId] = useState<string | null>(null)

  const handleSendReply = async (replyContent: string, commentId: string) => {
    try {
      const success = await sendReply(replyContent)
      if (success) {
        // 可以选择在发送成功后移除回复
        // removeReply(commentId)
      }
    } catch (error) {
      console.error('发送回复失败:', error)
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle>回复预览</CardTitle>
        <CardDescription>自动生成的回复内容</CardDescription>
      </CardHeader>
      <Separator />
      <CardContent>
        <ScrollArea className="py-2 h-[400px]">
          <div className="space-y-1">
            {replies.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                暂无回复数据
              </div>
            ) : (
              replies.map(reply => {
                const relatedComment = messages.find(
                  c => c.msg_id === reply.commentId,
                )
                return (
                  <div
                    key={reply.id}
                    className="group px-3 py-1.5 text-sm hover:bg-muted/50 rounded-lg transition-colors"
                    onMouseEnter={() => setHighlightedCommentId(reply.commentId)}
                    onMouseLeave={() => setHighlightedCommentId(null)}
                  >
                    <div className="flex flex-col gap-1">
                      {relatedComment && (
                        <div className="text-xs text-muted-foreground">
                          回复：
                          {relatedComment.nick_name} -{' '}
                          {relatedComment.content}
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-gray-700 flex-1">
                          {reply.replyContent}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="invisible group-hover:visible h-6 w-6"
                          title="发送"
                          onClick={() =>
                            handleSendReply(
                              reply.replyContent,
                              reply.commentId,
                            )
                          }
                        >
                          <SendHorizontalIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}