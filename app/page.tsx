"use client"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChatInterface } from "@/components/chat-interface"
import { GameHUD } from "@/components/game-hud"
import { GameSettings } from "@/components/game-settings"
import { AchievementNotification } from "@/components/achievement-notification"
import { InterestDiscoveryNotification } from "@/components/interest-discovery-notification"
import { GameEndScreen } from "@/components/game-end-screen"
import { ConversationHistory } from "@/components/conversation-history"
import { BeyondPresenceAvatar } from "@/components/beyond-presence-avatar"
import {
  ConversationGameLogic,
  type GameState,
  type Message,
  type Achievement,
  type GameSettings as GameSettingsType,
} from "@/lib/game-logic"
import type { GameMode } from "@/components/game-settings"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"

export default function ConversationGame() {
  const [gameState, setGameState] = useState<"menu" | "settings" | "playing" | "ended" | "history">("menu")
  const [gameLogicState, setGameLogicState] = useState<GameState>({
    engagement: 50,
    maxEngagement: 50,
    isActive: false,
    conversationCount: 0,
    topicsDiscussed: [],
    difficulty: "demo",
    score: 0,
    achievements: [],
    streakCount: 0,
    lastEngagementChange: 0,
    aiName: "Alex",
    lowEngagementStreak: 0,
    aiInterests: [], // Added aiInterests to initial state
    discoveredInterests: [],
    startTime: undefined,
    endTime: undefined,
    highScore: 0,
    isNewHighScore: false,
    gameDuration: 0, // Added gameDuration to initial state
  })
  const [messages, setMessages] = useState<Message[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [endReason, setEndReason] = useState<string>("")
  const [currentAchievement, setCurrentAchievement] = useState<Achievement | null>(null)
  const [discoveredInterest, setDiscoveredInterest] = useState<string | null>(null)
  const [dismissedInterests, setDismissedInterests] = useState<Set<string>>(new Set())
  const [gameSettings, setGameSettings] = useState<
    GameSettingsType & { gameMode: GameMode; enableAvatar: boolean; enableVoiceInput: boolean }
  >({
    difficulty: "demo",
    startingEngagement: 50,
    gameMode: "introvert-discovery",
    enableAvatar: true, // Enable avatar by default so users can see it
    enableVoiceInput: true, // Disable voice input by default
  })
  const [lastAiMessage, setLastAiMessage] = useState<string>("")
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false)
  const [engagementDeclineRate, setEngagementDeclineRate] = useState<number>(1.0)

  const gameLogicRef = useRef<ConversationGameLogic | null>(null)
  const voiceInputRef = useRef<{ stopListening: () => void } | null>(null)
  const waitingForAvatarRef = useRef<boolean>(false)
  const { toast } = useToast()

  useEffect(() => {
    gameLogicRef.current = new ConversationGameLogic(
      (state) => {
        console.log("[v0] Frontend: Received state update from game logic:", {
          engagement: state.engagement,
          gameDuration: state.gameDuration,
          discoveredInterests: state.discoveredInterests.length,
        })
        setGameLogicState({ ...state })
        // This prevents overwriting user messages that were just added to UI
        if (state.messages && state.messages.length > 0) {
          setMessages((prevMessages) => {
            const shouldSync = state.messages.length > prevMessages.length || !state.isActive

            if (shouldSync) {
              console.log("[v0] Frontend: Syncing messages from game logic", {
                reason: !state.isActive ? "game ending" : "new messages",
                prevCount: prevMessages.length,
                newCount: state.messages.length,
              })

              // If game is ending and there's a new AI message, set it for avatar to speak
              if (!state.isActive && state.messages.length > prevMessages.length) {
                const lastMessage = state.messages[state.messages.length - 1]
                if (lastMessage.sender === "ai") {
                  console.log("[v0] Frontend: Setting farewell message for avatar to speak:", lastMessage.text)
                  // Use a longer delay to ensure messages state updates first
                  setTimeout(() => {
                    console.log("[v0] Frontend: Actually setting lastAiMessage now")
                    setLastAiMessage(lastMessage.text)
                  }, 200)
                }
              }
              return state.messages
            }
            // Keep existing UI messages if counts match (prevents overwriting during processing)
            console.log("[v0] Frontend: Keeping existing UI messages (no new messages from game logic)")
            return prevMessages
          })
        }
      },
      (reason, finalState) => {
        console.log("[v0] Frontend: Game ending with reason:", reason)
        console.log("[v0] Frontend: Final state:", finalState)

        const endMessage = reason === "disengagement" ? "Game Over - They lost interest and left" : "Game ended"
        setEndReason(endMessage)
        setGameLogicState({ ...finalState })

        if (voiceInputRef.current) {
          try {
            voiceInputRef.current.stopListening()
          } catch (error) {
            console.error("[v0] Frontend: Error stopping voice input:", error)
          }
        }

        // Only delay for natural endings (disengagement), not manual endings
        if (reason === "disengagement") {
          if (gameSettings.enableAvatar && (isAvatarSpeaking || isProcessing)) {
            console.log("[v0] Frontend: Avatar is thinking/speaking, waiting for it to finish before showing end screen")
            waitingForAvatarRef.current = true
          } else {
            console.log("[v0] Frontend: Waiting 4 seconds before showing end screen")
            setLastAiMessage("It's been nice chatting with you, but I've gotta run.  See ya")
            setTimeout(() => {
              console.log("[v0] Frontend: Showing end screen now")
              setGameState("ended")

              if (finalState.isNewHighScore && finalState.score > 0) {
                setTimeout(() => {
                  toast({
                    title: "🎉 New High Score!",
                    description: `You scored ${finalState.score.toLocaleString()} points!`,
                    duration: 5000,
                  })
                }, 500)
              }
            }, 4000)
          }
        } else {
          // Manual ending - show end screen immediately
          setGameState("ended")

          if (finalState.isNewHighScore && finalState.score > 0) {
            setTimeout(() => {
              toast({
                title: "🎉 New High Score!",
                description: `You scored ${finalState.score.toLocaleString()} points!`,
                duration: 5000,
              })
            }, 500)
          }
        }
      },
      (achievement) => {
        setCurrentAchievement(achievement)
      },
      gameSettings,
      (interest: string) => {
        console.log("[v0] Frontend: Interest discovery callback triggered:", interest)
        console.log("[v0] Frontend: Currently dismissed interests:", Array.from(dismissedInterests))
        console.log("[v0] Frontend: Current discovered interest state:", discoveredInterest)

        if (!dismissedInterests.has(interest) && discoveredInterest !== interest) {
          console.log("[v0] Frontend: Showing new interest notification:", interest)
          setDiscoveredInterest(interest)
          toast({
            title: "🎉 Interest Discovered!",
            description: `You found out they love ${interest}!`,
            duration: 4000,
          })
        } else {
          console.log("[v0] Frontend: Skipping duplicate interest notification:", interest)
        }
      },
    )

    return () => {
      console.log("[v0] Frontend: Component unmounting, cleaning up game logic")
      if (gameLogicRef.current) {
        if (gameLogicRef.current.getGameState().isActive) {
          gameLogicRef.current.endGame("manual")
        }
      }
      if (voiceInputRef.current) {
        try {
          voiceInputRef.current.stopListening()
        } catch (error) {
          console.error("[v0] Frontend: Error stopping voice input during cleanup:", error)
        }
      }
    }
  }, []) // Removed dismissedInterests from dependency array to prevent recreation

  useEffect(() => {
    if (waitingForAvatarRef.current && !isAvatarSpeaking && !isProcessing) {
      console.log("[v0] Frontend: Avatar finished speaking, waiting 4 seconds before showing end screen")
      waitingForAvatarRef.current = false
      setLastAiMessage("It's been nice chatting with you, but I've gotta run.  See ya")

      setTimeout(() => {
        console.log("[v0] Frontend: Showing end screen now")
        setGameState("ended")

        if (gameLogicState.isNewHighScore && gameLogicState.score > 0) {
          setTimeout(() => {
            toast({
              title: "🎉 New High Score!",
              description: `You scored ${gameLogicState.score.toLocaleString()} points!`,
              duration: 5000,
            })
          }, 500)
        }
      }, 4000)
    }
  }, [isAvatarSpeaking, isProcessing, gameLogicState, toast])

  const startGame = () => {
    setGameState("playing")

    if (gameLogicRef.current) {
      gameLogicRef.current.startGame(gameSettings)
      const newGameState = gameLogicRef.current.getGameState()
      setGameLogicState(newGameState)

      setMessages([]) // Start with empty messages
      setLastAiMessage("") // Clear last message
      setDismissedInterests(new Set())
      setDiscoveredInterest(null)
      setEngagementDeclineRate(1.0)
      gameLogicRef.current.setEngagementDeclineRateMultiplier(1.0)

      console.log("[v0] Frontend: Game started successfully with settings:", gameSettings)
      console.log("[v0] Frontend: Voice input enabled:", gameSettings.enableVoiceInput)
    }
  }

  const endGame = () => {
    if (gameLogicRef.current) {
      gameLogicRef.current.endGame("manual")
    }
    if (voiceInputRef.current) {
      try {
        voiceInputRef.current.stopListening()
      } catch (error) {
        console.error("[v0] Frontend: Error stopping voice input:", error)
      }
    }
    setGameState("ended")
  }

  const handleSendMessage = async (messageText: string) => {
    if (!gameLogicRef.current || isProcessing) return

    console.log("[v0] Frontend: Starting message send process")
    setIsProcessing(true)

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: messageText,
      sender: "user",
      timestamp: new Date(),
    }
    // Add user message through game logic immediately for instant UI feedback
    gameLogicRef.current.addUserMessage(userMessage)
    const stateAfterUserMessage = gameLogicRef.current.getGameState()
    setMessages(stateAfterUserMessage.messages)
    console.log("[v0] Frontend: User message added through game logic")

    try {
      console.log("[v0] Frontend: Preparing API request with data:", messageText)

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText,
          currentEngagement: gameLogicState.engagement,
          conversationHistory: messages.slice(-6),
          aiName: gameLogicState.aiName,
          aiInterests: gameLogicState.aiInterests,
          gameMode: gameSettings.gameMode,
        }),
      })

      console.log("[v0] Frontend: API response status:", response.status)
      console.log("[v0] Frontend: API response ok:", response.ok)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[v0] Frontend: API error response:", errorText)
        throw new Error(`Failed to get AI response: ${response.status} - ${errorText}`)
      }

      const apiResponse = await response.json()
      console.log("[v0] Frontend: AI response received:", apiResponse)

      const aiResponseData = apiResponse.success ? apiResponse.data : apiResponse
      console.log("[v0] Frontend: Extracted AI response data:", aiResponseData)

      gameLogicRef.current.processAIResponse(aiResponseData)

      const updatedState = gameLogicRef.current.getGameState()
      setMessages(updatedState.messages)
      console.log("[v0] Frontend: Messages synced from game logic, total:", updatedState.messages.length)

      setLastAiMessage(updatedState.messages[updatedState.messages.length - 1].text)
    } catch (error) {
      console.error("[v0] Frontend: Error in handleSendMessage:", error)
      console.error("[v0] Frontend: Error details:", error.message, error.stack)
      const fallbackMessage: Message = {
        id: Date.now().toString(),
        text: "I'm sorry, I'm having trouble thinking right now... could you try again?",
        sender: "ai",
        timestamp: new Date(),
        engagementChange: -5,
        mood: "shy",
      }
      setMessages((prev) => [...prev, fallbackMessage])
      setLastAiMessage(fallbackMessage.text)
    } finally {
      console.log("[v0] Frontend: Finishing message send process")
      setIsProcessing(false)
    }
  }

  const handleAvatarSpeakingChange = (isSpeaking: boolean) => {
    console.log("[v0] Frontend: Ernald Avatar speaking state changed:", isSpeaking)
    setIsAvatarSpeaking(isSpeaking)
    if (!isSpeaking) {
      setLastAiMessage("") // Clear last message when avatar stops speaking
    }
  }

  const handleAvatarReady = () => {
    console.log("[v0] Frontend: Avatar is ready, adding welcome message")
    if (gameLogicRef.current && gameState === "playing") {
      const welcomeMessage = gameLogicRef.current.addWelcomeMessage()
      const updatedState = gameLogicRef.current.getGameState()
      setMessages(updatedState.messages)
      setLastAiMessage(welcomeMessage.text)
    }
  }

  const handleEngagementDeclineRateChange = (rate: number) => {
    setEngagementDeclineRate(rate)
    if (gameLogicRef.current) {
      gameLogicRef.current.setEngagementDeclineRateMultiplier(rate)
    }
  }

  const getMenuContent = () => {
    if (gameSettings.gameMode === "speed-dating") {
      return {
        title: "Speed Dating Challenge",
        description:
          "You're on a speed date! Keep your date highly engaged through great conversation to win their heart and get a second date. If their interest drops too low, they'll politely end the conversation and walk away. No timer - just pure chemistry!",
        buttonText: "Start Your Date",
      }
    } else {
      return {
        title: "Interest Discovery",
        description:
          "You've met someone who doesn't like to get into too much detail about their interests. Through patient conversation, try to discover their hidden interests & passions. The more you learn about what makes them tick, the more they'll open up to you.",
        buttonText: "Start Conversation",
      }
    }
  }

  const menuContent = getMenuContent()

  const resetHighScore = () => {
    if (gameLogicRef.current) {
      gameLogicRef.current.resetHighScore()
      setGameLogicState((prev) => ({ ...prev, highScore: 0, isNewHighScore: false }))
      toast({
        title: "High Score Reset",
        description: "Your high score has been reset to 0.",
        duration: 3000,
      })
    }
  }

  const handleInterestNotificationDismiss = () => {
    if (discoveredInterest) {
      console.log("[v0] Frontend: Dismissing interest notification:", discoveredInterest)
      setDismissedInterests((prev) => new Set(prev).add(discoveredInterest))
      setDiscoveredInterest(null)
    }
  }

  return (
    <div className="w-full h-screen relative overflow-hidden">
      <AchievementNotification achievement={currentAchievement} onDismiss={() => setCurrentAchievement(null)} />
      <InterestDiscoveryNotification interest={discoveredInterest} onDismiss={handleInterestNotificationDismiss} />
      <Toaster />

      {gameState === "menu" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <Card className="p-8 max-w-md mx-4 text-center backdrop-blur-sm bg-card/80">
            <h1 className="text-3xl font-bold mb-4 text-balance">{menuContent.title}</h1>
            <p className="text-muted-foreground mb-6 text-pretty">{menuContent.description}</p>
            <div className="space-y-3">
              <Button onClick={startGame} size="lg" className="w-full">
                {menuContent.buttonText}
              </Button>
              <Button onClick={() => setGameState("settings")} variant="outline" size="lg" className="w-full">
                Game Settings
              </Button>
            </div>
          </Card>
        </div>
      )}

      {gameState === "settings" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <GameSettings settings={gameSettings} onSettingsChange={setGameSettings} onStartGame={startGame} />
        </div>
      )}

      {gameState === "ended" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <GameEndScreen
            gameState={gameLogicState}
            endReason={endReason}
            onPlayAgain={startGame}
            onMainMenu={() => setGameState("menu")}
            onViewMessages={() => setGameState("history")}
            aiName={gameLogicState.aiName}
            onResetHighScore={resetHighScore}
          />
        </div>
      )}

      {gameState === "history" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <ConversationHistory
            messages={messages}
            aiName={gameLogicState.aiName}
            onBack={() => setGameState("ended")}
          />
        </div>
      )}

      {gameState === "playing" && (
        <>
          <div className="absolute top-4 left-4 right-[26rem] z-20">
            <GameHUD
              engagement={gameLogicState.engagement}
              score={gameLogicState.score}
              streakCount={gameLogicState.streakCount}
              difficulty={gameLogicState.difficulty}
              aiName={gameLogicState.aiName}
              onEndGame={endGame}
              conversationTips={gameLogicRef.current?.getConversationTips() || []}
              discoveredInterests={gameLogicState.discoveredInterests}
              gameDuration={gameLogicState.gameDuration}
              aiInterests={gameLogicState.aiInterests}
              engagementDeclineRate={engagementDeclineRate}
              onEngagementDeclineRateChange={handleEngagementDeclineRateChange}
            />
          </div>
          {gameSettings.enableAvatar && (
            <div className="absolute top-48 left-4 right-[26rem] bottom-4 z-10">
              <BeyondPresenceAvatar
                engagement={gameLogicState.engagement}
                isActive={gameState === "playing"}
                lastEngagementChange={gameLogicState.lastEngagementChange}
                isThinking={isProcessing}
                mood={messages.length > 0 ? messages[messages.length - 1]?.mood : "neutral"}
                aiName={gameLogicState.aiName}
                lastMessage={lastAiMessage}
                enableAvatar={gameSettings.enableAvatar}
                onSpeakingChange={handleAvatarSpeakingChange}
                onAvatarReady={handleAvatarReady} // Add avatar ready callback
              />
            </div>
          )}
          <div className="absolute top-50 right-4 z-30 w-96 max-w-[calc(50vw-2rem)]">
            <ChatInterface
              messages={messages}
              onSendMessage={handleSendMessage}
              isProcessing={isProcessing}
              currentEngagement={gameLogicState.engagement}
              lastEngagementChange={gameLogicState.lastEngagementChange}
              aiName={gameLogicState.aiName}
              gameLogic={gameLogicRef.current}
              enableVoiceInput={gameSettings.enableVoiceInput}
              voiceInputRef={voiceInputRef}
              gameState={gameState}
              isAvatarSpeaking={isAvatarSpeaking}
            />
          </div>
        </>
      )}
    </div>
  )
}
