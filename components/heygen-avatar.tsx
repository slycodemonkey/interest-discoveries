"use client"

import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Volume2 } from "lucide-react"

import StreamingAvatar, { AvatarQuality, TaskType } from "@heygen/streaming-avatar"

interface HeyGenAvatarProps {
  engagement: number
  isActive: boolean
  lastEngagementChange: number
  isThinking: boolean
  mood: string
  aiName: string
  lastMessage: string
  enableAvatar?: boolean
  onSpeakingChange?: (isSpeaking: boolean) => void
  onAvatarReady?: () => void // Add callback for when avatar is ready
}

export function HeyGenAvatar({
  engagement,
  isActive,
  lastEngagementChange,
  isThinking,
  mood,
  aiName,
  lastMessage,
  enableAvatar = true,
  onSpeakingChange,
  onAvatarReady, // Add avatar ready callback
}: HeyGenAvatarProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [streamingAvatar, setStreamingAvatar] = useState<StreamingAvatar | null>(null)
  const [sessionData, setSessionData] = useState<any>(null)
  const [pendingStream, setPendingStream] = useState<MediaStream | null>(null)
  const [isAvatarReady, setIsAvatarReady] = useState(false) // Track avatar readiness
  const [hasTriggeredWelcome, setHasTriggeredWelcome] = useState(false) // Track welcome message

  const FALLBACK_AVATARS = [
    { avatar_id: "josh_lite3_20230714", name: "Josh" },
    { avatar_id: "anna_public_3_20240108", name: "Anna" },
    { avatar_id: "eric_public_pro2_20230608", name: "Eric" },
  ]

  const FALLBACK_VOICES = [
    { voice_id: "pNInz6obpgDQGcFmaJgB", name: "Josh Voice" },
    { voice_id: "BVqmPms8hrZVmqUIXReM", name: "Anna Voice" },
    { voice_id: "2EiwWnXFnvU5JabPnv8n", name: "Eric Voice" },
  ]

  const detectGender = (name: string): "female" | "male" => {
    const femaleNames = [
      "anna",
      "emma",
      "sophia",
      "olivia",
      "ava",
      "isabella",
      "mia",
      "charlotte",
      "amelia",
      "harper",
      "evelyn",
      "abigail",
      "emily",
      "elizabeth",
      "mila",
      "ella",
      "avery",
      "sofia",
      "camila",
      "aria",
      "scarlett",
      "victoria",
      "madison",
      "luna",
      "grace",
      "chloe",
      "penelope",
      "layla",
      "riley",
      "zoey",
      "nora",
      "lily",
      "eleanor",
      "hannah",
      "lillian",
      "addison",
      "aubrey",
      "ellie",
      "stella",
      "natalie",
      "zoe",
      "leah",
      "hazel",
      "violet",
      "aurora",
      "savannah",
      "audrey",
      "brooklyn",
      "bella",
      "claire",
      "skylar",
      "lucy",
      "paisley",
      "everly",
      "anna",
      "caroline",
      "nova",
      "genesis",
      "emilia",
      "kennedy",
      "samantha",
      "maya",
      "willow",
      "kinsley",
      "naomi",
      "aaliyah",
      "elena",
      "sarah",
      "ariana",
      "allison",
      "gabriella",
      "alice",
      "madelyn",
      "cora",
      "ruby",
      "eva",
      "serenity",
      "autumn",
      "adeline",
      "hailey",
      "gianna",
      "valentina",
      "isla",
      "eliana",
      "quinn",
      "nevaeh",
      "ivy",
      "sadie",
      "piper",
      "lydia",
      "alexa",
      "josephine",
      "emery",
      "julia",
      "delilah",
      "arianna",
      "vivian",
      "kaylee",
      "sophie",
      "brielle",
      "katya",
      "kate",
      "katherine",
      "katie",
      "kathy",
      "maria",
      "mary",
      "jessica",
      "jennifer",
      "lisa",
      "rika",
    ]

    const normalizedName = name.toLowerCase().trim()
    return femaleNames.includes(normalizedName) ? "female" : "male"
  }

  const getAvatarConfig = () => {
    const gender = detectGender(aiName)
    const selectedAvatarName = gender === "female" ? "Rika_CasualLook_public" : "Graham_CasualLook_public"

    console.log(`[v0] HeyGen Avatar: Detected gender for "${aiName}": ${gender}, using avatar: ${selectedAvatarName}`)

    return {
      avatarName: selectedAvatarName,
      emotion: mood === "excited" ? "excited" : mood === "sad" ? "sad" : "neutral",
    }
  }

  const attachStreamToVideo = (stream: MediaStream) => {
    console.log("[v0] HeyGen Avatar: Attempting to attach stream to video")

    if (videoRef.current) {
      console.log("[v0] HeyGen Avatar: Video element found, setting srcObject")
      videoRef.current.srcObject = stream
      setPendingStream(null)

      videoRef.current.onloadedmetadata = () => {
        console.log("[v0] HeyGen Avatar: Video metadata loaded, attempting play")
        videoRef.current
          ?.play()
          .then(() => {
            console.log("[v0] HeyGen Avatar: Video play successful")
          })
          .catch((playError) => {
            console.error("[v0] HeyGen Avatar: Video play failed:", playError)
          })
      }
    } else {
      console.log("[v0] HeyGen Avatar: Video element not ready, storing stream for later")
      setPendingStream(stream)
    }
  }

  useEffect(() => {
    if (pendingStream && videoRef.current && !videoRef.current.srcObject) {
      console.log("[v0] HeyGen Avatar: Video element now available, attaching pending stream")
      attachStreamToVideo(pendingStream)
    }
  }, [pendingStream, isConnected])

  const initializeSession = async () => {
    if (!isActive || !enableAvatar) return

    console.log("[v0] HeyGen Avatar: Starting initialization")
    setIsLoading(true)
    setError(null)
    setIsAvatarReady(false) // Reset ready state
    setHasTriggeredWelcome(false) // Reset welcome trigger

    try {
      console.log("[v0] HeyGen Avatar: Requesting token from API route")
      const tokenResponse = await fetch("/api/heygen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "get_token",
        }),
      })

      console.log("[v0] HeyGen Avatar: Token response status:", tokenResponse.status)
      console.log("[v0] HeyGen Avatar: Token response ok:", tokenResponse.ok)

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text()
        console.error("[v0] HeyGen Avatar: Token request failed:", errorText)
        throw new Error(`Failed to get access token: ${tokenResponse.status} - ${errorText}`)
      }

      const tokenData = await tokenResponse.json()
      console.log("[v0] HeyGen Avatar: Token received:", !!tokenData.data?.token)
      console.log("[v0] HeyGen Avatar: Token data structure:", Object.keys(tokenData))

      if (!tokenData.success || !tokenData.data?.token) {
        console.error("[v0] HeyGen Avatar: Invalid token response structure:", tokenData)
        throw new Error("Invalid token response")
      }

      console.log("[v0] HeyGen Avatar: Creating StreamingAvatar instance with token")
      const avatar = new StreamingAvatar({
        token: tokenData.data.token,
      })

      console.log("[v0] HeyGen Avatar: StreamingAvatar instance created successfully")
      setStreamingAvatar(avatar)

      avatar.on("avatar_start_talking", () => {
        console.log("[v0] HeyGen Avatar: Started talking")
        setIsSpeaking(true)
        onSpeakingChange?.(true)
      })

      avatar.on("avatar_stop_talking", () => {
        console.log("[v0] HeyGen Avatar: Stopped talking")
        setIsSpeaking(false)
        onSpeakingChange?.(false)
      })

      avatar.on("stream_ready", (event) => {
        console.log("[v0] HeyGen Avatar: Stream ready event received")
        console.log("[v0] HeyGen Avatar: Event detail:", !!event.detail)
        console.log("[v0] HeyGen Avatar: Video ref current:", !!videoRef.current)

        if (event.detail) {
          attachStreamToVideo(event.detail)
          setIsAvatarReady(true)
          console.log("[v0] HeyGen Avatar: Avatar is now ready for interaction")
        } else {
          console.log("[v0] HeyGen Avatar: No stream in event detail")
        }
      })

      avatar.on("stream_disconnected", () => {
        console.log("[v0] HeyGen Avatar: Stream disconnected")
        setIsConnected(false)
        setIsAvatarReady(false) // Reset ready state on disconnect
        setPendingStream(null)
      })

      avatar.on("error", (error) => {
        console.error("[v0] HeyGen Avatar: SDK error event:", error)
        setError(error.message || "Avatar SDK error")
        setIsLoading(false)
        setIsAvatarReady(false)
      })

      const avatarConfig = getAvatarConfig()
      console.log("[v0] HeyGen Avatar: Using config:", avatarConfig)

      console.log("[v0] HeyGen Avatar: Attempting to create avatar session")

      const createAvatarPromise = avatar.createStartAvatar({
        avatarName: avatarConfig.avatarName,
        quality: AvatarQuality.High,
      })

      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Avatar creation timeout after 30 seconds")), 30000)
      })

      const sessionInfo = await Promise.race([createAvatarPromise, timeoutPromise])

      console.log("[v0] HeyGen Avatar: Session created successfully:", sessionInfo)
      setSessionData(sessionInfo)
      setIsConnected(true)
      setIsLoading(false)
    } catch (err) {
      console.error("[v0] HeyGen Avatar: Initialization failed:", err)

      let errorMessage = "Failed to connect"
      if (err instanceof Error) {
        if (err.message.includes("Failed to fetch")) {
          errorMessage = "Network connection failed. Please check your internet connection and try again."
        } else if (err.message.includes("timeout")) {
          errorMessage = "Connection timeout. The avatar service may be busy, please try again."
        } else if (err.message.includes("token")) {
          errorMessage = "Authentication failed. Please refresh the page and try again."
        } else {
          errorMessage = err.message
        }
      }

      setError(errorMessage)
      setIsLoading(false)
      setIsAvatarReady(false) // Reset ready state on error
    }
  }

  const speakMessage = async (text: string) => {
    if (!streamingAvatar || !sessionData?.session_id || !text || !enableAvatar) return

    console.log(`[v0] HeyGen Avatar: Speaking message: ${text}`)
    setIsSpeaking(true)

    try {
      await streamingAvatar.speak({
        text: text,
        task_type: TaskType.REPEAT,
      })
      console.log("[v0] HeyGen Avatar: Finished speaking")
    } catch (err) {
      console.error("[v0] HeyGen Avatar: Speaking failed:", err)
      setIsSpeaking(false)
      setError(err instanceof Error ? err.message : "Failed to speak")
    }
  }

  const stopStreamingSession = async () => {
    if (!sessionData?.session_id) {
      console.log("[v0] HeyGen Avatar: No session to stop")
      return
    }

    console.log("[v0] HeyGen Avatar: Stopping streaming session:", sessionData.session_id.substring(0, 20) + "...")

    try {
      const response = await fetch("/api/heygen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "stop_session",
          session_token: sessionData.session_id,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[v0] HeyGen Avatar: Failed to stop session:", errorText)
        return
      }

      const result = await response.json()
      console.log("[v0] HeyGen Avatar: Session stopped successfully:", result.message)
    } catch (err) {
      console.error("[v0] HeyGen Avatar: Error stopping session:", err)
    }
  }

  useEffect(() => {
    console.log(
      "[v0] HeyGen Avatar: Effect triggered - lastMessage:",
      lastMessage,
      "isConnected:",
      isConnected,
      "isThinking:",
      isThinking,
      "streamingAvatar:",
      !!streamingAvatar,
      "sessionData:",
      !!sessionData,
      "enableAvatar:",
      enableAvatar,
      "isAvatarReady:",
      isAvatarReady, // Add ready state to logs
    )
    if (lastMessage && isConnected && !isThinking && streamingAvatar && sessionData && enableAvatar && isAvatarReady) {
      console.log("[v0] HeyGen Avatar: Conditions met, speaking message")
      speakMessage(lastMessage)
    }
  }, [lastMessage, isConnected, isThinking, streamingAvatar, sessionData, enableAvatar, isAvatarReady]) // Add isAvatarReady dependency

  useEffect(() => {
    console.log(
      "[v0] HeyGen Avatar: Effect triggered - isActive:",
      isActive,
      "isConnected:",
      isConnected,
      "isLoading:",
      isLoading,
      "streamingAvatar:",
      !!streamingAvatar,
      "enableAvatar:",
      enableAvatar,
    )
    if (isActive && !isConnected && !isLoading && !streamingAvatar && enableAvatar) {
      console.log("[v0] HeyGen Avatar: Conditions met, initializing session")
      initializeSession()
    }
  }, [isActive, enableAvatar])

  useEffect(() => {
    return () => {
      if (streamingAvatar) {
        console.log("[v0] HeyGen Avatar: Cleaning up - closing voice chat")
        streamingAvatar.closeVoiceChat()
      }
      if (sessionData?.session_id) {
        console.log("[v0] HeyGen Avatar: Cleaning up - stopping streaming session")
        stopStreamingSession()
      }
    }
  }, [streamingAvatar, sessionData])

  useEffect(() => {
    if (!isActive && sessionData?.session_id && isConnected) {
      console.log("[v0] HeyGen Avatar: Game ended, stopping streaming session")
      stopStreamingSession()
      setIsConnected(false)
      setIsAvatarReady(false) // Reset ready state when game ends
      setHasTriggeredWelcome(false) // Reset welcome trigger
      setSessionData(null)
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
      setPendingStream(null)
    }
  }, [isActive, sessionData, isConnected])

  useEffect(() => {
    if (isAvatarReady && !hasTriggeredWelcome && onAvatarReady && isActive) {
      console.log("[v0] HeyGen Avatar: Avatar ready, triggering welcome message")
      setHasTriggeredWelcome(true)
      // Small delay to ensure avatar is fully ready
      setTimeout(() => {
        onAvatarReady()
      }, 1000)
    }
  }, [isAvatarReady, hasTriggeredWelcome, onAvatarReady, isActive])

  const getEngagementStyling = () => {
    if (engagement >= 80) return "border-green-400 shadow-green-400/20"
    if (engagement >= 60) return "border-blue-400 shadow-blue-400/20"
    if (engagement >= 40) return "border-yellow-400 shadow-yellow-400/20"
    if (engagement >= 20) return "border-orange-400 shadow-orange-400/20"
    return "border-red-400 shadow-red-400/20"
  }

  const getStatusColor = () => {
    if (error) return "text-red-500"
    if (isConnected && isSpeaking) return "text-green-500"
    if (isConnected) return "text-blue-500"
    if (isLoading) return "text-yellow-500"
    return "text-gray-500"
  }

  if (!enableAvatar) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-start">
        <Card className="relative w-full max-w-md aspect-[3/4] overflow-hidden border-2 shadow-lg transition-all duration-300 py-0 pb-6 border-gray-300">
          <div className="relative w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold mb-4 mx-auto">
                  {aiName.charAt(0)}
                </div>
                <p className="text-lg font-semibold">{aiName}</p>
                <p className="text-sm text-muted-foreground capitalize">{mood}</p>
                <p className="text-xs text-muted-foreground mt-2">Avatar disabled</p>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2 z-20">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gray-400" />
                <span className="text-gray-400">Avatar Disabled</span>
              </div>
              <div className="flex items-center gap-1">
                <span>Engagement: {engagement}%</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-start">
      <Card
        className={`relative w-full max-w-md aspect-[3/4] overflow-hidden border-2 shadow-lg transition-all duration-300 py-0 pb-6 ${getEngagementStyling()}`}
      >
        <div className="relative w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
          {error && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="text-center p-4 max-w-sm">
                <p className="text-sm text-red-500 mb-2">Connection Error</p>
                <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{error}</p>
                <div className="flex flex-col gap-2">
                  <Button onClick={initializeSession} size="sm" variant="outline" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      "Retry Connection"
                    )}
                  </Button>
                  <Button
                    onClick={() => {
                      setError(null)
                      console.log("[v0] HeyGen Avatar: User chose to continue without avatar")
                    }}
                    size="sm"
                    variant="ghost"
                    className="text-xs"
                  >
                    Continue without avatar
                  </Button>
                </div>
              </div>
            </div>
          )}

          {streamingAvatar && (
            <>
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                autoPlay
                muted={false}
                playsInline
                controls={false}
              />

              {!videoRef.current?.srcObject && !pendingStream && (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold mb-4 mx-auto">
                      {aiName.charAt(0)}
                    </div>
                    <p className="text-lg font-semibold">{aiName}</p>
                    <p className="text-sm text-muted-foreground capitalize">{mood}</p>
                    <p className="text-xs text-muted-foreground mt-2">Waiting for video stream...</p>
                  </div>
                </div>
              )}
            </>
          )}

          {isSpeaking && (
            <div className="absolute top-4 right-4 z-20">
              <div className="flex items-center gap-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm">
                <Volume2 className="w-4 h-4" />
                Speaking
              </div>
            </div>
          )}

          {isThinking && (
            <div className="absolute top-4 left-4 z-20">
              <div className="flex items-center gap-2 bg-blue-500 text-white px-3 py-1 rounded-full text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                Thinking
              </div>
            </div>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2 z-20">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-400" : "bg-red-400"}`} />
              <span className={getStatusColor()}>
                {error ? "Error" : isConnected ? "Connected" : isLoading ? "Connecting..." : "Disconnected"}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span>Engagement: {engagement}%</span>
            </div>
          </div>
        </div>
      </Card>

      {process.env.NODE_ENV === "development" && (
        <div className="mt-2 text-xs text-muted-foreground text-center">
          <p>
            Mood: {mood} | Engagement: {engagement}% | Speaking: {isSpeaking ? "Yes" : "No"}
          </p>
          <p>Session: {sessionData?.session_id ? "Active" : "None"}</p>
          <p>Stream: {videoRef.current?.srcObject ? "Connected" : pendingStream ? "Pending" : "Waiting"}</p>
          <p>Avatar Enabled: {enableAvatar ? "Yes" : "No"}</p>
        </div>
      )}
    </div>
  )
}
