"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, MessageCircle, User, Bot } from "lucide-react"
import type { Message } from "@/lib/game-logic"

interface ConversationHistoryProps {
  messages: Message[]
  aiName: string
  onBack: () => void
}

export function ConversationHistory({ messages, aiName, onBack }: ConversationHistoryProps) {
  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const getMoodColor = (mood?: string) => {
    switch (mood) {
      case "excited":
        return "text-green-500"
      case "interested":
        return "text-blue-500"
      case "shy":
        return "text-purple-500"
      case "neutral":
        return "text-gray-500"
      default:
        return "text-gray-500"
    }
  }

  const getMoodIcon = (mood?: string) => {
    switch (mood) {
      case "excited":
        return "😊"
      case "interested":
        return "🤔"
      case "shy":
        return "😳"
      case "neutral":
        return "😐"
      default:
        return "💬"
    }
  }

  return (
    <Card className="p-6 max-w-2xl mx-4 backdrop-blur-sm bg-card/90 max-h-[80vh] overflow-hidden flex flex-col">
      <div className="flex items-center gap-3 mb-6 sticky top-0 bg-card/90 backdrop-blur-sm z-10 pb-4 border-b">
        <Button onClick={onBack} variant="ghost" size="sm" className="p-2">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h2 className="text-xl font-bold">Conversation History</h2>
          <p className="text-sm text-muted-foreground">
            {messages.length} messages with {aiName}
          </p>
        </div>
      </div>

      <div className="space-y-4 overflow-y-auto flex-1">
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-3 ${message.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.sender === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {message.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className={`flex-1 max-w-[70%] ${message.sender === "user" ? "text-right" : "text-left"}`}>
              <div
                className={`inline-block p-3 rounded-lg ${
                  message.sender === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                }`}
              >
                <p className="text-sm">{message.text}</p>
              </div>

              <div
                className={`flex items-center gap-2 mt-1 text-xs text-muted-foreground ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <span>{formatTime(message.timestamp)}</span>

                {message.sender === "ai" && message.mood && (
                  <Badge variant="outline" className="text-xs px-1 py-0">
                    <span className="mr-1">{getMoodIcon(message.mood)}</span>
                    <span className={getMoodColor(message.mood)}>{message.mood}</span>
                  </Badge>
                )}

                {message.engagementChange && (
                  <Badge
                    variant={message.engagementChange > 0 ? "default" : "destructive"}
                    className="text-xs px-1 py-0"
                  >
                    {message.engagementChange > 0 ? "+" : ""}
                    {message.engagementChange} pts
                    {message.engagementReason && <span className="ml-1 opacity-75">({message.engagementReason})</span>}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ))}

        {messages.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No messages in this conversation</p>
          </div>
        )}
      </div>
    </Card>
  )
}
