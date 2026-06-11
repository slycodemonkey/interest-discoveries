"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Trophy, MessageCircle, Target, Award, Eye, RotateCcw } from "lucide-react"
import type { GameState } from "@/lib/game-logic"
import { useState } from "react"

interface GameEndScreenProps {
  gameState: GameState
  endReason: string
  onPlayAgain: () => void
  onMainMenu: () => void
  onViewMessages: () => void // Added callback for viewing messages
  aiName?: string
  onResetHighScore?: () => void // Added callback for resetting high score
}

export function GameEndScreen({
  gameState,
  endReason,
  onPlayAgain,
  onMainMenu,
  onViewMessages,
  aiName = "AI",
  onResetHighScore,
}: GameEndScreenProps) {
  const [showDiscoveredInterests, setShowDiscoveredInterests] = useState(false)
  const [showUndiscoveredInterests, setShowUndiscoveredInterests] = useState(false)
  const displayScore = gameState.score ?? 0

  const getEndTitle = () => {
    if (gameState.isNewHighScore) return "🎉 New High Score!"
    if (gameState.engagement >= 10) return "Game Complete"
    return "Conversation Failed"
  }

  const getEndMessage = () => {
    if (endReason === "disengagement") {
      return `${aiName} lost interest and decided to leave. Try discovering their interests to keep them engaged!`
    }

    if (gameState.isNewHighScore) {
      return `Amazing! You set a new high score of ${displayScore.toLocaleString()} points! ${aiName} really enjoyed the conversation.`
    }

    return gameState.engagement >= 10
      ? `${aiName} appreciated the chat. Your score: ${displayScore.toLocaleString()} points.`
      : `${aiName} felt the conversation wasn't working out.`
  }

  const unlockedAchievements = gameState.achievements.filter((a) => a.unlocked)
  const undiscoveredInterests = gameState.aiInterests.filter(
    (interest) => !gameState.discoveredInterests.includes(interest),
  )

  return (
    <Card className="p-6 max-w-lg mx-4 backdrop-blur-sm bg-card/90 max-h-[80vh] overflow-y-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">{getEndTitle()}</h2>
        <p className="text-muted-foreground text-sm mb-4">{getEndMessage()}</p>

        <div className="flex items-center justify-center gap-2 mb-4">
          <Trophy className="w-6 h-6 text-yellow-400" />
            <span className="text-2xl font-bold">{displayScore.toLocaleString()}</span>
          <span className="text-sm text-muted-foreground">points</span>
        </div>

        {gameState.highScore && gameState.highScore > 0 && (
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-sm text-muted-foreground">
              High Score: {gameState.highScore.toLocaleString()}
              {gameState.isNewHighScore && <span className="text-green-500 ml-1">← NEW!</span>}
            </span>
          </div>
        )}

        <Badge
          variant={
            gameState.difficulty === "hard"
              ? "destructive"
              : gameState.difficulty === "demo" || gameState.difficulty === "easy"
                ? "secondary"
                : "default"
          }
        >
          {gameState.difficulty.charAt(0).toUpperCase() + gameState.difficulty.slice(1)} Mode
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 bg-muted/50 rounded-lg">
          <Target className="w-5 h-5 mx-auto mb-1 text-primary" />
          <div className="font-bold text-lg">{Math.round(gameState.peakEngagement)}%</div>
          <div className="text-xs text-muted-foreground">Peak Engagement</div>
        </div>

        <div className="text-center p-3 bg-muted/50 rounded-lg">
          <svg className="w-5 h-5 mx-auto mb-1 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12,6 12,12 16,14" />
          </svg>
          <div className="font-bold text-lg">
            {gameState.startTime && gameState.endTime
              ? (() => {
                  const elapsedMs = gameState.endTime.getTime() - gameState.startTime.getTime()
                  const totalSeconds = Math.floor(elapsedMs / 1000)
                  const minutes = Math.floor(totalSeconds / 60)
                  const seconds = totalSeconds % 60
                  return `${minutes}:${seconds.toString().padStart(2, "0")}`
                })()
              : "0:00"}
          </div>
          <div className="text-xs text-muted-foreground">Game Duration</div>
        </div>

        <button
          onClick={onViewMessages}
          className="text-center p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors cursor-pointer"
        >
          <MessageCircle className="w-5 h-5 mx-auto mb-1 text-primary" />
          <div className="font-bold text-lg">{gameState.messages.length}</div>
          <div className="text-xs text-muted-foreground">Messages Sent</div>
        </button>

        <button
          onClick={() => setShowDiscoveredInterests(true)}
          className="text-center p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors cursor-pointer"
          disabled={gameState.discoveredInterests.length === 0}
        >
          <Award className="w-5 h-5 mx-auto mb-1 text-primary" />
          <div className="font-bold text-lg">{gameState.discoveredInterests.length}</div>
          <div className="text-xs text-muted-foreground">
            Discovered Interests {gameState.discoveredInterests.length > 0 && <Eye className="w-3 h-3 inline ml-1" />}
          </div>
        </button>

        <button
          onClick={() => setShowUndiscoveredInterests(true)}
          className="text-center p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors cursor-pointer"
          disabled={undiscoveredInterests.length === 0}
        >
          <Eye className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
          <div className="font-bold text-lg">{undiscoveredInterests.length}</div>
          <div className="text-xs text-muted-foreground">
            Undiscovered Interests {undiscoveredInterests.length > 0 && <Eye className="w-3 h-3 inline ml-1" />}
          </div>
        </button>

        <div className="text-center p-3 bg-muted/50 rounded-lg">
          <Trophy className="w-5 h-5 mx-auto mb-1 text-primary" />
          <div className="font-bold text-lg">{gameState.highScore ? gameState.highScore.toLocaleString() : "0"}</div>
          <div className="text-xs text-muted-foreground">High Score</div>
        </div>
      </div>

      {showDiscoveredInterests && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="p-6 max-w-md w-full max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                Discovered Interests
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDiscoveredInterests(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </Button>
            </div>

            {gameState.discoveredInterests.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground mb-3">
                  You successfully discovered {gameState.discoveredInterests.length} of {aiName}'s interests:
                </p>
                <div className="space-y-2">
                  {gameState.discoveredInterests.map((interest, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800"
                    >
                      <Trophy className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                      <span className="font-medium text-green-800 dark:text-green-200 capitalize">{interest}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Each discovered interest earned you +200 bonus points and +15% engagement!
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No interests were discovered during this conversation.
              </p>
            )}
          </Card>
        </div>
      )}

      {showUndiscoveredInterests && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="p-6 max-w-md w-full max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Eye className="w-5 h-5 text-muted-foreground" />
                Undiscovered Interests
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUndiscoveredInterests(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </Button>
            </div>

            {undiscoveredInterests.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground mb-3">
                  You missed {undiscoveredInterests.length} of {aiName}'s interests:
                </p>
                <div className="space-y-2">
                  {undiscoveredInterests.map((interest, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800"
                    >
                      <Eye className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" />
                      <span className="font-medium text-red-800 dark:text-red-200 capitalize">{interest}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Each discovered interest would have earned you +200 bonus points and +15% engagement!
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                Amazing! You discovered all of {aiName}'s interests!
              </p>
            )}
          </Card>
        </div>
      )}

      {/* Topics Discussed */}
      {gameState.topicsDiscussed.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-2 text-sm">Topics Discussed</h3>
          <div className="flex flex-wrap gap-1">
            {gameState.topicsDiscussed.map((topic, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {topic}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Achievements */}
      {unlockedAchievements.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
            <Award className="w-4 h-4" />
            Achievements Unlocked ({unlockedAchievements.length})
          </h3>
          <div className="space-y-2">
            {unlockedAchievements.map((achievement) => (
              <div
                key={achievement.id}
                className="flex items-center gap-3 p-2 bg-yellow-400/10 rounded-lg border border-yellow-400/20"
              >
                <Trophy className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{achievement.name}</div>
                  <div className="text-xs text-muted-foreground">{achievement.description}</div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  +100
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Engagement Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium">Engagement Progress</span>
          <span className="text-sm text-muted-foreground">{Math.round(gameState.engagement)}%</span>
        </div>
        <Progress value={gameState.engagement} className="h-2" />
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>Lose: &lt;15%</span>
          <span>Keep going!</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <Button onClick={onPlayAgain} className="w-full">
          Play Again
        </Button>
        <Button onClick={onMainMenu} variant="outline" className="w-full bg-transparent">
          Main Menu
        </Button>
        {gameState.highScore && gameState.highScore > 0 && onResetHighScore && (
          <Button
            onClick={onResetHighScore}
            variant="ghost"
            size="sm"
            className="w-full text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset High Score
          </Button>
        )}
      </div>
    </Card>
  )
}
