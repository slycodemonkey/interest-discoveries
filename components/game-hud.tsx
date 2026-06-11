"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Lightbulb, Trophy, Zap, Target, Clock, Gauge } from "lucide-react"
import { useState } from "react"
import { Slider } from "@/components/ui/slider"

interface GameHUDProps {
  engagement: number
  score: number
  streakCount: number
  difficulty: "demo" | "easy" | "normal" | "hard"
  aiName: string
  onEndGame: () => void
  conversationTips: string[]
  discoveredInterests: string[]
  gameDuration?: number
  aiInterests?: string[]
  engagementDeclineRate?: number
  onEngagementDeclineRateChange?: (rate: number) => void
}

export function GameHUD({
  engagement,
  score,
  streakCount,
  difficulty,
  aiName,
  onEndGame,
  conversationTips,
  discoveredInterests,
  gameDuration = 0,
  aiInterests = [], // Added aiInterests with default empty array
  engagementDeclineRate = 1.0,
  onEngagementDeclineRateChange,
}: GameHUDProps) {
  const [showTips, setShowTips] = useState(false)
  const [showEngagementControl, setShowEngagementControl] = useState(false)

  console.log("[v0] GameHUD: Component re-rendered with:", {
    engagement,
    gameDuration,
    discoveredInterestsCount: discoveredInterests.length,
    timestamp: new Date().toISOString(),
  })

  console.log("[v0] GameHUD: Received engagement value:", engagement)
  console.log("[v0] GameHUD: Received discoveredInterests:", discoveredInterests)
  console.log("[v0] GameHUD: discoveredInterests.length:", discoveredInterests.length)
  console.log("[v0] GameHUD: Received gameDuration:", gameDuration)

  const getEngagementLabel = () => {
    if (engagement > 80) return "Excited!"
    if (engagement > 60) return "Very Engaged"
    if (engagement > 40) return "Slightly Engaged"
    if (engagement > 20) return "Getting Bored"
    if (engagement >= 10) return "Bored!"
    return "Game Over"
  }

  const getEngagementColor = () => {
    if (engagement > 60) return "default"
    if (engagement >= 10) return "secondary"
    return "destructive"
  }

  const getDifficultyColor = () => {
    switch (difficulty) {
      case "demo":
        return "bg-purple-500/20 text-purple-400"
      case "easy":
        return "bg-green-500/20 text-green-400"
      case "hard":
        return "bg-red-500/20 text-red-400"
      default:
        return "bg-blue-500/20 text-blue-400"
    }
  }

  const formatGameTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const totalInterests = 10

  return (
    <div className="fixed top-4 left-4 right-4 z-20 p-2">
      <div className="space-y-3">
        {/* Main HUD Card */}
        <Card className="backdrop-blur-sm bg-card/90 border-border/50 shadow-lg">
          <div className="flex justify-between items-start gap-3 p-6">
            {/* Left side - Score and Tips */}
            <div className="flex-1 flex justify-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="w-4 h-4 text-yellow-400" />
                  <span className="font-semibold text-sm">Score</span>
                </div>
                <div className="font-bold text-lg">{score.toLocaleString()}</div>
                {streakCount > 0 && (
                  <div className="flex items-center gap-1 mt-1">
                    <Zap className="w-3 h-3 text-orange-400" />
                    <span className="text-xs text-orange-400">x{streakCount} streak</span>
                  </div>
                )}
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-400" />
                  <span className="font-semibold text-sm">Time</span>
                </div>
                <div className="font-bold text-lg">{formatGameTime(gameDuration)}</div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="font-semibold text-sm">{aiName}</span>
                </div>
                <Badge variant={getEngagementColor()} className="text-xs">
                  {Math.round(engagement)}% {getEngagementLabel()}
                </Badge>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Trophy className="w-4 h-4 text-green-600 dark:text-green-400" />
                  <span className="font-semibold text-sm">
                    Discovered ({discoveredInterests.length}/{totalInterests})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 max-w-[200px]">
                  {discoveredInterests.length > 0 ? (
                    discoveredInterests.map((interest, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 border-green-300 dark:border-green-700"
                      >
                        {interest}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">None yet - keep exploring!</span>
                  )}
                </div>
              </div>

              <div className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTips(!showTips)}
                  className="flex items-center justify-center gap-2"
                >
                  <Lightbulb className="w-4 h-4" />
                  Tips
                </Button>
              </div>
              {difficulty === "demo" && (
                <div className="text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowEngagementControl(!showEngagementControl)}
                    className="flex items-center gap-2"
                  >
                    <Gauge className="w-4 h-4" />
                    Engagement Decline Rate
                  </Button>
                </div>
              )}
            </div>

            {/* Right side - Difficulty and Controls */}
            <div className="flex gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  <Badge className={`text-xs ${getDifficultyColor()}`}>
                    {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                  </Badge>
                </div>
              </div>

              <Button variant="outline" size="sm" onClick={onEndGame}>
                End Game
              </Button>
            </div>
          </div>
        </Card>

        {showTips && (
          <Card className="backdrop-blur-sm bg-card/90 border-border/50 shadow-lg max-w-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                Conversation Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="text-sm space-y-1">
                {conversationTips.map((tip, index) => (
                  <li key={index} className="text-muted-foreground">
                    • {tip}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
      {showEngagementControl && difficulty === "demo" && (
          <Card className="backdrop-blur-sm bg-card/90 border-border/50 shadow-lg max-w-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center justify-center gap-2">
                <Gauge className="w-4 h-4" />
                Engagement Decline Rate
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="text-center text-xs text-muted-foreground">
                Adjust how quickly engagement decreases over time
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs font-medium min-w-[60px]">Slower</span>
                <Slider
                  value={[engagementDeclineRate]}
                  onValueChange={(values) => onEngagementDeclineRateChange?.(values[0])}
                  min={0.1}
                  max={50.0}
                  step={5.0}
                  className="flex-1"
                />
                <span className="text-xs font-medium min-w-[60px] text-right">Faster</span>
              </div>
              <div className="text-center">
                <Badge variant="secondary" className="text-xs">
                  {engagementDeclineRate.toFixed(1)}x
                </Badge>
              </div>
              <div className="text-center text-xs text-muted-foreground">
                {engagementDeclineRate < 0.5 && "Very slow decline - great for demos"}
                {engagementDeclineRate >= 0.5 && engagementDeclineRate < 1.0 && "Slower than normal"}
                {engagementDeclineRate === 1.0 && "Normal decline rate"}
                {engagementDeclineRate > 1.0 && engagementDeclineRate <= 3.0 && "Faster than normal"}
                {engagementDeclineRate > 3.0 && engagementDeclineRate <= 10.0 && "Very fast decline"}
                {engagementDeclineRate > 10.0 && "Extremely fast - instant challenge!"}
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  )
}
