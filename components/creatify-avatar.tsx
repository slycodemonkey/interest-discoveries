"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Play, Pause, RotateCcw } from "lucide-react"

interface CreatifyAvatarProps {
  engagement: number
  isActive: boolean
  lastEngagementChange?: number
  isThinking?: boolean
  mood?: "shy" | "neutral" | "interested" | "excited"
  aiName?: string
  lastMessage?: string
  onVideoReady?: (videoUrl: string) => void
}

export function CreatifyAvatar({
  engagement,
  isActive,
  lastEngagementChange = 0,
  isThinking = false,
  mood = "neutral",
  aiName = "AI",
  lastMessage = "",
  onVideoReady,
}: CreatifyAvatarProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [jobId, setJobId] = useState<string | null>(null)
  const [generationProgress, setGenerationProgress] = useState<string>("idle")

  // Generate video when new message arrives
  const generateVideo = useCallback(
    async (text: string) => {
      if (!text.trim() || isGenerating) return

      console.log("[v0] CreatifyAvatar: Starting video generation for:", text.substring(0, 50))
      setIsGenerating(true)
      setError(null)
      setGenerationProgress("initiating")

      try {
        const response = await fetch("/api/creatify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: text.trim(),
            emotion: mood,
            engagement: engagement,
            avatarId: "default", // Could be made configurable
          }),
        })

        if (!response.ok) {
          throw new Error(`Failed to generate avatar video: ${response.status}`)
        }

        const result = await response.json()
        console.log("[v0] CreatifyAvatar: Video generation response:", result)

        if (result.video_url) {
          // Video is ready immediately
          setVideoUrl(result.video_url)
          setGenerationProgress("completed")
          onVideoReady?.(result.video_url)
        } else if (result.job_id) {
          // Video is being processed
          setJobId(result.job_id)
          setGenerationProgress("processing")
          pollVideoStatus(result.job_id)
        }
      } catch (err) {
        console.error("[v0] CreatifyAvatar: Error generating video:", err)
        setError(err instanceof Error ? err.message : "Failed to generate avatar video")
        setGenerationProgress("error")
      } finally {
        setIsGenerating(false)
      }
    },
    [mood, engagement, onVideoReady],
  )

  // Poll for video completion status
  const pollVideoStatus = useCallback(
    async (jobId: string) => {
      const maxAttempts = 30 // 30 attempts with 2-second intervals = 1 minute max
      let attempts = 0

      const poll = async () => {
        try {
          const response = await fetch(`/api/creatify?job_id=${jobId}`)
          if (!response.ok) throw new Error("Failed to check video status")

          const result = await response.json()
          console.log("[v0] CreatifyAvatar: Status check:", result.status)

          if (result.status === "completed" && result.video_url) {
            setVideoUrl(result.video_url)
            setGenerationProgress("completed")
            onVideoReady?.(result.video_url)
            return
          }

          if (result.status === "failed") {
            setError("Video generation failed")
            setGenerationProgress("error")
            return
          }

          // Continue polling if still processing
          attempts++
          if (attempts < maxAttempts) {
            setTimeout(poll, 2000) // Poll every 2 seconds
          } else {
            setError("Video generation timed out")
            setGenerationProgress("error")
          }
        } catch (err) {
          console.error("[v0] CreatifyAvatar: Status polling error:", err)
          setError("Failed to check video status")
          setGenerationProgress("error")
        }
      }

      poll()
    },
    [onVideoReady],
  )

  // Generate video when lastMessage changes
  useEffect(() => {
    if (lastMessage && isActive) {
      generateVideo(lastMessage)
    }
  }, [lastMessage, isActive, generateVideo])

  const handlePlayPause = () => {
    if (!videoRef.current || !videoUrl) return

    if (isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
    } else {
      videoRef.current.play()
      setIsPlaying(true)
    }
  }

  const handleVideoEnd = () => {
    setIsPlaying(false)
  }

  const handleVideoError = () => {
    setError("Video playback failed")
    setIsPlaying(false)
  }

  const getStatusMessage = () => {
    switch (generationProgress) {
      case "initiating":
        return "Starting video generation..."
      case "processing":
        return "Creating your avatar video..."
      case "completed":
        return "Avatar ready!"
      case "error":
        return error || "Generation failed"
      default:
        return `${aiName} is ready to speak`
    }
  }

  const getEngagementColor = () => {
    if (engagement > 80) return "border-green-400"
    if (engagement > 60) return "border-blue-400"
    if (engagement > 40) return "border-yellow-400"
    return "border-red-400"
  }

  return (
    <Card className={`relative overflow-hidden ${getEngagementColor()} border-2`}>
      {/* Video Container */}
      <div className="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center relative">
        {videoUrl ? (
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-cover"
            onEnded={handleVideoEnd}
            onError={handleVideoError}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            muted={false}
            playsInline
          />
        ) : (
          <div className="text-center p-6">
            {isGenerating || generationProgress === "processing" ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">{getStatusMessage()}</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center">
                  <span className="text-2xl">😔</span>
                </div>
                <p className="text-sm text-destructive">{error}</p>
                <Button variant="outline" size="sm" onClick={() => lastMessage && generateVideo(lastMessage)}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-2xl">🤖</span>
                </div>
                <p className="text-sm text-muted-foreground">{getStatusMessage()}</p>
              </div>
            )}
          </div>
        )}

        {/* Video Controls Overlay */}
        {videoUrl && (
          <div className="absolute bottom-2 left-2 right-2 flex justify-center">
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePlayPause}
              className="bg-black/50 hover:bg-black/70 text-white"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
          </div>
        )}

        {/* Thinking Indicator */}
        {isThinking && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/50 rounded-full px-2 py-1">
            <Loader2 className="w-3 h-3 animate-spin text-white" />
            <span className="text-xs text-white">Thinking...</span>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="p-2 bg-card/50 border-t">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                engagement > 70 ? "bg-green-400" : engagement > 40 ? "bg-yellow-400" : "bg-red-400"
              }`}
            />
            <span className="text-xs font-medium">{aiName}</span>
            <span className="text-xs text-muted-foreground">
              {Math.round(engagement)}% engaged • {mood}
            </span>
          </div>
          {lastEngagementChange !== 0 && (
            <span className={`text-xs font-medium ${lastEngagementChange > 0 ? "text-green-500" : "text-red-500"}`}>
              {lastEngagementChange > 0 ? "+" : ""}
              {lastEngagementChange}
            </span>
          )}
        </div>
      </div>
    </Card>
  )
}
