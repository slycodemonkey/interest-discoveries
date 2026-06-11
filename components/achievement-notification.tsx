"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Achievement {
  id: string
  name: string
  description: string
  unlocked: boolean
  unlockedAt?: Date
}

interface AchievementNotificationProps {
  achievement: Achievement | null
  onDismiss: () => void
}

export function AchievementNotification({ achievement, onDismiss }: AchievementNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (achievement) {
      setIsVisible(true)
      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(onDismiss, 300) // Wait for animation
      }, 2000)

      return () => clearTimeout(timer)
    }
  }, [achievement, onDismiss])

  if (!achievement || !isVisible) return null

  return (
    <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-right-full duration-300">
      <Card className="p-4 backdrop-blur-sm bg-card/90 border-2 border-yellow-400/50 shadow-lg max-w-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-yellow-400/20 flex items-center justify-center flex-shrink-0">
            <Trophy className="w-5 h-5 text-yellow-400" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-sm">Achievement Unlocked!</h3>
              <Badge variant="secondary" className="text-xs">
                +100 pts
              </Badge>
            </div>
            <p className="font-medium text-yellow-400 text-sm">{achievement.name}</p>
            <p className="text-xs text-muted-foreground mt-1">{achievement.description}</p>
          </div>

          <Button variant="ghost" size="sm" onClick={() => setIsVisible(false)} className="h-6 w-6 p-0">
            <X className="w-3 h-3" />
          </Button>
        </div>
      </Card>
    </div>
  )
}
