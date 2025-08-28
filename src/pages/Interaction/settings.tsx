import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/useToast'
import { useWxChannelInteraction } from '@/hooks/useWxChannelInteraction'
import { ArrowLeft, Plus, Trash } from 'lucide-react'

export default function InteractionSettings() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { config, updateConfig } = useWxChannelInteraction()
  
  const [rules, setRules] = useState(config.autoReply.rules || [])
  
  // 添加新规则
  const addRule = () => {
    setRules([...rules, { keywords: [], contents: [] }])
  }
  
  // 删除规则
  const removeRule = (index: number) => {
    const newRules = [...rules]
    newRules.splice(index, 1)
    setRules(newRules)
  }
  
  // 更新规则关键词
  const updateKeywords = (index: number, keywords: string) => {
    const newRules = [...rules]
    newRules[index].keywords = keywords.split(',').map(k => k.trim()).filter(Boolean)
    setRules(newRules)
  }
  
  // 更新规则回复内容
  const updateContents = (index: number, contents: string) => {
    const newRules = [...rules]
    newRules[index].contents = contents.split('\n').map(c => c.trim()).filter(Boolean)
    setRules(newRules)
  }
  
  // 保存所有规则
  const saveRules = () => {
    updateConfig({
      autoReply: {
        ...config.autoReply,
        rules
      }
    })
    toast.success('自动回复规则已保存')
  }
  
  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">视频号互动设置</h1>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>关键词自动回复规则</CardTitle>
          <CardDescription>
            设置关键词触发的自动回复内容，支持多个关键词和多个回复内容
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {rules.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              暂无规则，点击下方按钮添加规则
            </div>
          ) : (
            rules.map((rule, index) => (
              <div key={index} className="space-y-4 pb-4 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">规则 {index + 1}</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRule(index)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor={`keywords-${index}`}>触发关键词</Label>
                  <Input
                    id={`keywords-${index}`}
                    value={rule.keywords.join(', ')}
                    onChange={(e) => updateKeywords(index, e.target.value)}
                    placeholder="输入关键词，用逗号分隔"
                  />
                  <p className="text-sm text-muted-foreground">
                    多个关键词用逗号分隔，弹幕中包含任一关键词即触发回复
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor={`contents-${index}`}>回复内容</Label>
                  <Textarea
                    id={`contents-${index}`}
                    value={rule.contents.join('\n')}
                    onChange={(e) => updateContents(index, e.target.value)}
                    placeholder="输入回复内容，每行一条"
                    rows={4}
                  />
                  <p className="text-sm text-muted-foreground">
                    每行一条回复内容，系统将随机选择其中一条进行回复，可使用{'{用户名}'}作为用户名称占位符
                  </p>
                </div>
              </div>
            ))
          )}
          
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={addRule}
              className="flex items-center gap-1"
            >
              <Plus className="h-4 w-4" />
              添加规则
            </Button>
            
            <Button onClick={saveRules}>
              保存所有规则
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}