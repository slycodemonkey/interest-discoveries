"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface InterestDiscoveryNotificationProps {
  interest: string | null
  onDismiss: () => void
}

export function InterestDiscoveryNotification({ interest, onDismiss }: InterestDiscoveryNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const currentInterestRef = useRef<string | null>(null)
  const onDismissRef = useRef(onDismiss)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    console.log("[v0] InterestDiscoveryNotification: useEffect triggered", {
      interest,
      isVisible,
      hasTimer: !!timerRef.current,
    })

    if (interest) {
      if (interest !== currentInterestRef.current) {
        console.log("[v0] InterestDiscoveryNotification: New interest detected, showing notification for:", interest)

        if (timerRef.current) {
          clearTimeout(timerRef.current)
          timerRef.current = null
        }

        currentInterestRef.current = interest
        setIsVisible(true)

        console.log("[v0] InterestDiscoveryNotification: Setting 2-second timer")
        timerRef.current = setTimeout(() => {
          console.log("[v0] InterestDiscoveryNotification: Timer fired after 2 seconds, hiding notification")
          setIsVisible(false)
          setTimeout(() => {
            console.log("[v0] InterestDiscoveryNotification: Calling onDismiss after animation")
            onDismissRef.current()
            timerRef.current = null
            currentInterestRef.current = null
          }, 300)
        }, 2500)
      }
    } else {
      console.log("[v0] InterestDiscoveryNotification: No interest, resetting state")
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      setIsVisible(false)
      currentInterestRef.current = null
    }

    return () => {
      // Don't clear the timer here - let it complete naturally
    }
  }, [interest]) // Removed onDismiss from dependencies

  const handleDismiss = () => {
    console.log("[v0] InterestDiscoveryNotification: Manual dismiss clicked")
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setIsVisible(false)
    setTimeout(() => {
      onDismissRef.current()
      currentInterestRef.current = null
    }, 300)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        console.log("[v0] InterestDiscoveryNotification: Cleaning up timer on unmount")
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  if (!interest || !isVisible) {
    return null
  }

  console.log("[v0] InterestDiscoveryNotification: Rendering notification for:", interest)

  return (
    <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-right-full duration-300">
      <Card className="p-4 backdrop-blur-sm bg-card/90 border-2 border-blue-400/50 shadow-lg max-w-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-400/20 flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-blue-400" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-sm">Interest Discovered!</h3>
              <Badge variant="secondary" className="text-xs">
                +8 engagement
              </Badge>
            </div>
            <p className="font-medium text-blue-400 text-sm capitalize">{interest}</p>
            <p className="text-xs text-muted-foreground mt-1">You found something they're passionate about!</p>
          </div>

          <Button variant="ghost" size="sm" onClick={handleDismiss} className="h-6 w-6 p-0">
            <X className="w-3 h-3" />
          </Button>
        </div>
      </Card>
    </div>
  )
}
