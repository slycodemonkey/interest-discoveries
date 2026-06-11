"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { VoiceInput } from "@/components/ui/voice-input"
import { Send, User, Bot, Loader2, TrendingUp, TrendingDown } from "lucide-react"

interface Message {
  id: string
  text: string
  sender: "user" | "ai"
  timestamp: Date
  engagementChange?: number
  mood?: "shy" | "neutral" | "interested" | "excited"
  engagementReason?: string
}

interface ChatInterfaceProps {
  messages: Message[]
  onSendMessage: (message: string) => void
  isProcessing?: boolean
  currentEngagement: number
  lastEngagementChange: number
  aiName: string
  gameLogic?: any
  enableVoiceInput?: boolean
  voiceInputRef?: React.MutableRefObject<{ stopListening: () => void } | null>
  gameState?: string
  isAvatarSpeaking?: boolean
}

export function ChatInterface({
  messages,
  onSendMessage,
  isProcessing = false,
  currentEngagement,
  lastEngagementChange,
  aiName,
  gameLogic,
  enableVoiceInput = false,
  voiceInputRef,
  gameState,
  isAvatarSpeaking = false,
}: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState("")
  const [isContinuousListening, setIsContinuousListening] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
    // Also scroll using the messages end ref if available
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    // Immediate scroll
    scrollToBottom()

    // Delayed scroll to handle DOM updates
    const timer1 = setTimeout(scrollToBottom, 50)
    const timer2 = setTimeout(scrollToBottom, 150)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [messages])

  useEffect(() => {
    if (!isProcessing) {
      setTimeout(scrollToBottom, 100)
    }
  }, [isProcessing])

  useEffect(() => {
    if (!isProcessing && inputRef.current) {
      console.log("[v0] ChatInterface: Processing completed, restoring focus")
      inputRef.current.focus()
    }
  }, [isProcessing])

  const handleSend = () => {
    if (inputValue.trim() && !isProcessing) {
      console.log(
        "[v0] ChatInterface: About to send message, input has focus:",
        document.activeElement === inputRef.current,
      )
      onSendMessage(inputValue.trim())
      setInputValue("")

      // Try immediate focus
      inputRef.current?.focus()
      console.log(
        "[v0] ChatInterface: Immediate focus attempt, input has focus:",
        document.activeElement === inputRef.current,
      )

      // Try after next tick
      setTimeout(() => {
        inputRef.current?.focus()
        console.log(
          "[v0] ChatInterface: setTimeout focus attempt, input has focus:",
          document.activeElement === inputRef.current,
        )
      }, 0)

      // Try after a short delay to handle async operations
      setTimeout(() => {
        inputRef.current?.focus()
        console.log(
          "[v0] ChatInterface: Delayed focus attempt, input has focus:",
          document.activeElement === inputRef.current,
        )
      }, 100)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const getMoodEmoji = (mood?: string) => {
    switch (mood) {
      case "shy":
        return "😳"
      case "interested":
        return "🤔"
      case "excited":
        return "😊"
      default:
        return "😐"
    }
  }

  const getEngagementIcon = (change?: number) => {
    if (change === undefined) return null
    if (change > 0) return <TrendingUp className="w-3 h-3" />
    if (change < 0) return <TrendingDown className="w-3 h-3" />
    return null
  }

  const getEngagementColor = (change?: number) => {
    if (change === undefined) return ""
    if (change > 10) return "text-green-500"
    if (change > 0) return "text-green-400"
    if (change === 0) return "text-muted-foreground"
    if (change > -10) return "text-orange-400"
    return "text-red-400"
  }

  const getEngagementText = (change: number) => {
    return `${change >= 0 ? "+" : "-"}${change}`
  }

  const getPlaceholderText = () => {
    return `Chat with ${aiName} to discover their interests`
  }

  const getSuggestions = () => {
    if (gameLogic) {
      const tips = gameLogic.getConversationTips()
      if (tips && tips.length >= 2) {
        return tips.slice(0, 3) // Show up to 3 hints
      }
    }

    if (messages.length <= 2) {
      return ["What books do you like?", "Any hobbies?", "What makes you curious?"]
    }

    if (currentEngagement < 40) {
      return ["Favorite book?", "Tech interests?", "Like philosophy?"]
    }

    return ["Most fascinating thing you learned?", "Topic you could discuss for hours?", "Thoughts on AI?"]
  }

  const filterBodyLanguage = (text: string) => {
    return text
      .replace(/\*[^*]*\*/g, "")
      .replace(/\s+/g, " ")
      .trim()
  }

  const handleVoiceTranscript = (transcript: string) => {
    setInputValue(transcript)
    // Auto-focus the input after voice input
    setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
  }

  const handleVoiceAutoSend = (transcript: string) => {
    if (transcript.trim() && !isProcessing) {
      console.log("[v0] ChatInterface: Auto-sending voice message:", transcript)
      onSendMessage(transcript.trim())
      setInputValue("") // Clear the input after auto-send
    }
  }

  const handleContinuousModeToggle = (isActive: boolean) => {
    console.log("[v0] ChatInterface: Continuous listening toggled:", isActive)
    setIsContinuousListening(isActive)
  }

  return (
    <Card className="backdrop-blur-sm bg-card/95 border-border/50 shadow-2xl max-w-sm">
      {/* Engagement Status Bar */}
      <div className="px-3 py-1.5 border-b border-border/50 bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                currentEngagement > 70 ? "bg-green-400" : currentEngagement > 40 ? "bg-yellow-400" : "bg-red-400"
              }`}
            />
            <span className="text-xs font-medium">
              {aiName} {
                currentEngagement > 80 ?
                  "is pumped to chat more!" :
                  currentEngagement > 60 ?
                    "is getting excited about this chat" :
                    currentEngagement > 40 ?
                      "is mildly interested in this chat" :
                      currentEngagement > 20 ?
                        "is getting a bit bored..." :
                        currentEngagement >= 10 ?
                          "has zoned out..." :
                          "is not interested in chatting anymore!"}
            </span>
          </div>
          {enableVoiceInput && isContinuousListening && (
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
              <span className="text-xs text-muted-foreground">Voice active</span>
            </div>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <ScrollArea className="h-64 p-3" ref={scrollAreaRef}>
        <div className="space-y-2">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-2 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.sender === "ai" && (
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-3 h-3 text-primary" />
                </div>
              )}

              <div
                className={`max-w-xs px-2 py-1.5 rounded-lg text-xs ${
                  message.sender === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                <div className="flex items-start gap-1">
                  {message.sender === "ai" && message.mood && (
                    <span className="text-xs">{getMoodEmoji(message.mood)}</span>
                  )}
                  <span>{filterBodyLanguage(message.text)}</span>
                </div>

                {message.engagementChange !== undefined && (
                  <div
                    className={`text-xs mt-1 font-medium flex items-center gap-1 ${getEngagementColor(message.engagementChange)}`}
                  >
                    {getEngagementIcon(message.engagementChange)}
                    <span>{getEngagementText(message.engagementChange)}</span>
                    {message.engagementReason ? (
                      <span className="text-muted-foreground ml-1">- {message.engagementReason}</span>
                    ) : message.engagementChange === 0 ? (
                      <span className="text-muted-foreground ml-1">- Neutral Response</span>
                    ) : null}
                  </div>
                )}
              </div>

              {message.sender === "user" && (
                <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <User className="w-3 h-3 text-accent-foreground" />
                </div>
              )}
            </div>
          ))}

          {isProcessing && (
            <div className="flex gap-2 justify-start">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Bot className="w-3 h-3 text-primary" />
              </div>
              <div className="bg-muted text-muted-foreground px-2 py-1.5 rounded-lg text-xs flex items-center gap-2">
                <Loader2 className="w-3 h-3 animate-spin" />
                {aiName} is thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Suggestions */}
      {/* {(messages.length <= 3 || (gameLogic && gameLogic.gameState.discoveredInterests.length === 0)) && (
        <div className="px-3 py-1.5 border-b border-border/50">
          <div className="text-xs text-muted-foreground mb-1">
            {gameLogic && gameLogic.gameState.discoveredInterests.length === 0
              ? "Conversation hints:"
              : "Quick starts:"}
          </div>
          <div className="flex flex-wrap gap-1">
            {getSuggestions().map((suggestion, index) => (
              <Button
                key={index}
                variant="ghost"
                size="sm"
                className="text-xs h-5 px-1.5"
                onClick={() => setInputValue(suggestion)}
                disabled={isProcessing}
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      )} */}

      {/* Input Area */}
      <div className="p-3 bg-card/50">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={getPlaceholderText()}
            className="flex-1 bg-background/80 text-xs h-8"
            disabled={isProcessing}
          />
          {enableVoiceInput && (
            <VoiceInput
              onTranscript={handleVoiceTranscript}
              onAutoSend={handleVoiceAutoSend}
              disabled={isProcessing || isAvatarSpeaking || gameState !== "playing"}
              continuousMode={true}
              ref={voiceInputRef}
              autoStart={gameState === "playing"}
              pauseWhileSpeaking={true}
              onContinuousModeToggle={handleContinuousModeToggle}
            />
          )}
          <Button onClick={handleSend} size="sm" disabled={!inputValue.trim() || isProcessing} className="h-8 w-8 p-0">
            {isProcessing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
          </Button>
        </div>
      </div>
    </Card>
  )
}
