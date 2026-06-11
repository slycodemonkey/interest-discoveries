"use client"

import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Volume2 } from "lucide-react"
import {
  Room,
  RoomEvent,
  AudioTrack,
  type RemoteTrack,
  type RemoteTrackPublication,
  type RemoteParticipant,
  ParticipantKind,
} from "livekit-client"

interface BeyondPresenceAvatarProps {
  engagement: number
  isActive: boolean
  lastEngagementChange: number
  isThinking: boolean
  mood: string
  aiName: string
  lastMessage: string
  enableAvatar?: boolean
  onSpeakingChange?: (isSpeaking: boolean) => void
  onAvatarReady?: () => void
}

// helper that attaches debug logging to a remote LiveKit audio track
function attachDebugAudio(track: AudioTrack) {
  // create audio context + source
  const ctx = new AudioContext();
  const src = ctx.createMediaStreamSource(new MediaStream([track.mediaStreamTrack]));

  // create a ScriptProcessor to observe audio frames
  const processor = ctx.createScriptProcessor(4096, 1, 1);

  processor.onaudioprocess = (event) => {
    const input = event.inputBuffer.getChannelData(0);
    let sum = 0.0;
    for (let i = 0; i < input.length; i++) sum += Math.abs(input[i]);

    // log an RMS-ish average amplitude
    const avg = sum / input.length;
    if (avg > 0.0001) {
      console.log(
        `[Audio Debug] playing ${input.length} samples, avg amplitude = ${avg.toFixed(6)}`
      );
    }
  };

  src.connect(processor);
  processor.connect(ctx.destination);

  console.log("[Audio Debug] Debug audio pipeline attached");
}

export function BeyondPresenceAvatar({
  engagement,
  isActive,
  lastEngagementChange,
  isThinking,
  mood,
  aiName,
  lastMessage,
  enableAvatar = true,
  onSpeakingChange,
  onAvatarReady,
}: BeyondPresenceAvatarProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [roomData, setRoomData] = useState<any>(null)
  const [isAvatarReady, setIsAvatarReady] = useState(false)
  const [hasTriggeredWelcome, setHasTriggeredWelcome] = useState(false)
  const [liveKitRoom, setLiveKitRoom] = useState<any>(null)
  const [avatarWorker, setAvatarWorker] = useState<any>(null)

  const connectToLiveKitRoom = async (roomUrl: string, token: string) => {
    try {
      const room = new Room()

      room.on(
        RoomEvent.TrackSubscribed,
        (track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
          console.log("[v0] Beyond Presence Avatar: Track subscribed:", track.kind, "from", participant.identity)
          console.log("[v0] Beyond Presence Avatar - Subscribed track details:", {
            kind: track.kind,
            source: publication.source,
            sid: publication.trackSid,
            participant: participant.identity,
          });

          // 🔗 Attach video track
          if (track.kind === "video" && videoRef.current && participant.kind === ParticipantKind.AGENT && participant.attributes["lk.publish_on_behalf"]) {
            track.attach(videoRef.current)
            setIsAvatarReady(true)
            console.log("[v0] Beyond Presence Avatar: Video track attached")
          }



          // 🔊 Attach audio track
          if (track.kind === "audio" && audioRef.current &&
              participant.kind === ParticipantKind.AGENT &&
              participant.attributes["lk.publish_on_behalf"]) {
            track.attach(audioRef.current)
          }
        },
      )

      room.on(
        RoomEvent.TrackUnsubscribed,
        (track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
          console.log("[v0] Beyond Presence Avatar: Track unsubscribed:", track.kind, "from", participant.identity)
          track.detach()
        },
      )

      room.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
        console.log("[v0] Beyond Presence Avatar: Participant connected:", participant.identity, participant.kind)

        if (participant.kind === ParticipantKind.AGENT && participant.attributes["lk.publish_on_behalf"]) {
          console.log("[v0] Beyond Presence Avatar: Avatar worker connected")
          setAvatarWorker(participant)
        }
      })

      room.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
        console.log("[v0] Beyond Presence Avatar: Participant disconnected:", participant.identity)
        if (participant === avatarWorker) {
          setAvatarWorker(null)
          setIsAvatarReady(false)
        }
      })

      room.on(RoomEvent.Connected, () => {
        console.log("[v0] Beyond Presence Avatar: Connected to LiveKit room")
        setIsConnected(true)
        isConnectingRef.current = false
      })

      room.on(RoomEvent.Disconnected, () => {
        console.log("[v0] Beyond Presence Avatar: Disconnected from LiveKit room")
        setIsConnected(false)
        isConnectingRef.current = false
        setIsAvatarReady(false)
        setAvatarWorker(null)
      })

      room.on("dataReceived", (payload, participant, kind) => {
        const text = new TextDecoder().decode(payload)
        if (text === "AVATAR_SPEAKING_START") {
          console.log("[v0] AVATAR_SPEAKING_START")
          setIsSpeaking(true)
          onSpeakingChange?.(true)
        } else if (text === "AVATAR_SPEAKING_END") {
          console.log("[v0] AVATAR_SPEAKING_END")
          setIsSpeaking(false)
          onSpeakingChange?.(false)
        }
      })

      await room.connect(roomUrl, token)
      setLiveKitRoom(room)

      return room
    } catch (err) {
      console.error("[v0] Beyond Presence Avatar: Failed to connect to LiveKit room:", err)
      throw err
    }
  }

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
    console.log(`[v0] Beyond Presence Avatar: Detected gender for "${aiName}": ${gender}`)

    return {
      gender,
      emotion: mood === "excited" ? "excited" : mood === "sad" ? "sad" : "neutral",
    }
  }

  const isConnectingRef = useRef(false)
  const initializeSession = async () => {
    if (!isActive || !enableAvatar || isConnectingRef.current) return

    console.log("[v0] Beyond Presence Avatar: Starting LiveKit session initialization")
    setIsLoading(true)
    isConnectingRef.current = true
    setError(null)
    setIsAvatarReady(false)
    setHasTriggeredWelcome(false)

    try {
      console.log("[v0] Beyond Presence Avatar: Creating LiveKit room and avatar session")

      const startTime = Date.now()
      console.log("[v0] Beyond Presence Avatar: Request start time:", startTime)

      const response = await fetch(
        `http://localhost:3001/api/livekit/token?identity=${encodeURIComponent(aiName)}&roomName=demo-room-2`
      )

      const endTime = Date.now()
      console.log("[v0] Beyond Presence Avatar: Request completed in:", endTime - startTime, "ms")

      const { token } = await response.json()

      if (!token) {
        throw new Error("Invalid token response")
      }

      const requestBody = {
        action: "create_livekit_session",
        roomName: "demo-room-2",
        agentName: "AW_LwVaHPffLHXNQ",
      }

      const beyondResponse = await fetch("/api/beyond-presence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestBody }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(`Server error: ${response.status} ${JSON.stringify(err)}`)
      }

      const roomUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL!
      // const roomUrl = "wss://my-vibe-coding-demos-29v8f6yl.livekit.cloud"

      console.log("[v0] Beyond Presence Avatar: LiveKit session created successfully: token", token)
      console.log("[v0] Beyond Presence Avatar: LiveKit session created successfully: roomUrl", roomUrl)

      setRoomData({ roomUrl, token })

      console.log("[v0] Beyond Presence Avatar: LiveKit session created successfully:")

      console.log("[v0] Beyond Presence Avatar: Attempting LiveKit connection")
      await connectToLiveKitRoom(roomUrl, token)
      setIsLoading(false)
    } catch (err) {
      console.error("[v0] Beyond Presence Avatar: Initialization failed:", err)

      if (err instanceof Error) {
        console.error("[v0] Beyond Presence Avatar: Error name:", err.name)
        console.error("[v0] Beyond Presence Avatar: Error message:", err.message)
        console.error("[v0] Beyond Presence Avatar: Error stack:", err.stack)
      }

      let errorMessage = "Failed to connect"
      if (err instanceof Error) {
        if (err.message.includes("Failed to fetch")) {
          errorMessage = "Network connection failed. Please check your internet connection and try again."
        } else if (err.message.includes("timeout")) {
          errorMessage = "Connection timeout. The avatar service may be busy, please try again."
        } else if (err.message.includes("token") || err.message.includes("auth")) {
          errorMessage = "Authentication failed. Please refresh the page and try again."
        } else {
          errorMessage = err.message
        }
      }

      setError(errorMessage)
      setIsLoading(false)
      setIsAvatarReady(false)
    }
  }

  const speakMessage = async (text: string) => {
    if (!text || !enableAvatar) return


    console.log(`[v0] Beyond Presence Avatar: Speaking message via Bey: ${text}`)

    try {
      liveKitRoom.localParticipant.publishData(
        new TextEncoder().encode(text),
        { reliable: true },
        "bey-avatar-agent",
      );
    } catch (err) {
      console.error("❌ speakMessage failed:", err)
    }
  }

  const stopSession = async () => {
    if (!liveKitRoom) {
      console.log("[v0] Beyond Presence Avatar: No LiveKit room to disconnect")
      return
    }

    console.log("[v0] Beyond Presence Avatar: Disconnecting from LiveKit room")

    try {
      await liveKitRoom.disconnect()
      setLiveKitRoom(null)
      setAvatarWorker(null)
      console.log("[v0] Beyond Presence Avatar: Successfully disconnected from LiveKit room")
    } catch (err) {
      console.error("[v0] Beyond Presence Avatar: Error disconnecting from LiveKit room:", err)
    }
  }

  useEffect(() => {
    console.log(
      "[v0] Beyond Presence Avatar: Message effect triggered - lastMessage:",
      lastMessage,
      "isConnected:",
      isConnected,
      "isThinking:",
      isThinking,
      "enableAvatar:",
      enableAvatar,
      "isAvatarReady:",
      isAvatarReady,
    )

    if (lastMessage && isConnected /*&& !isThinking*/ && enableAvatar /*&& isAvatarReady*/) {
      console.log("[v0] Beyond Presence Avatar: Conditions met, speaking message")
      speakMessage(lastMessage)
    }
  }, [lastMessage, isConnected, isThinking, enableAvatar, isAvatarReady])

  useEffect(() => {
    console.log(
      "[v0] Beyond Presence Avatar: Initialization effect triggered - isActive:",
      isActive,
      "isConnecting:",
      isConnectingRef.current,
      "isConnected:",
      isConnected,
      "isLoading:",
      isLoading,
      "enableAvatar:",
      enableAvatar,
      "roomData:",
      roomData,
    )

    if (isActive && !isConnectingRef.current && !isConnected && !isLoading && enableAvatar && !roomData) {
      console.log("[v0] Beyond Presence Avatar: Conditions met, initializing session")
      initializeSession()
    }
  }, [isActive, isConnectingRef.current, isConnected, isLoading, enableAvatar, roomData])

  useEffect(() => {
    if (!isActive && liveKitRoom && isConnected) {
      console.log("[v0] Beyond Presence Avatar: Game ended, stopping session")
      stopSession()
      setIsConnected(false)
      isConnectingRef.current = false
      setIsAvatarReady(false)
      setHasTriggeredWelcome(false)
      setRoomData(null)
    }
  }, [isActive, liveKitRoom, isConnected])

  useEffect(() => {
    if (isAvatarReady && !hasTriggeredWelcome && onAvatarReady && isActive) {
      console.log("[v0] Beyond Presence Avatar: Avatar ready, triggering welcome message")
      setHasTriggeredWelcome(true)
      setTimeout(() => {
        onAvatarReady()
      }, 1000)
    }
  }, [isAvatarReady, hasTriggeredWelcome, onAvatarReady, isActive])

  useEffect(() => {
    return () => {
      if (liveKitRoom) {
        console.log("[v0] Beyond Presence Avatar: Cleaning up - disconnecting from LiveKit room")
        stopSession()
      }
    }
  }, [liveKitRoom])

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
              {/* <div className="flex items-center gap-1">
                <span>Engagement: {engagement}%</span>
              </div> */}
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
                      console.log("[v0] Beyond Presence Avatar: User chose to continue without avatar")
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

          <audio ref={audioRef} autoPlay playsInline/>

          {roomData && (
            <>
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                autoPlay
                muted={false}
                playsInline
                controls={false}
              />

              {!isAvatarReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold mb-4 mx-auto">
                      {aiName.charAt(0)}
                    </div>
                    <p className="text-lg font-semibold">{aiName}</p>
                    <p className="text-sm text-muted-foreground capitalize">{mood}</p>
                    <p className="text-xs text-muted-foreground mt-2">Waiting for avatar worker...</p>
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
            {/* <div className="flex items-center gap-1">
              <span>Engagement: {engagement}%</span>
            </div> */}
          </div>
        </div>
      </Card>

      {/* {process.env.NODE_ENV === "development" && (
        <div className="mt-2 text-xs text-muted-foreground text-center">
          <p>
            Mood: {mood} | Engagement: {engagement}% | Speaking: {isSpeaking ? "Yes" : "No"}
          </p>
          <p>Room: {roomData?.roomName ? "Active" : "None"}</p>
          <p>Avatar Worker: {avatarWorker ? "Connected" : "None"}</p>
          <p>Avatar Enabled: {enableAvatar ? "Yes" : "No"}</p>
          <p>Provider: Beyond Presence (LiveKit)</p>
        </div>
      )} */}
    </div>
  )
}
