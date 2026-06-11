"use client"

import { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react"
import { Button } from "@/components/ui/button"
import { Mic, MicOff, Loader2, WifiOff, AlertCircle } from "lucide-react"

interface VoiceInputProps {
  onTranscript: (text: string) => void
  onAutoSend?: (text: string) => void
  disabled?: boolean
  className?: string
  continuousMode?: boolean
  autoStart?: boolean
  pauseWhileSpeaking?: boolean
  onContinuousModeToggle?: (isActive: boolean) => void
  botFinishedResponding?: boolean
}

export interface VoiceInputRef {
  stopListening: () => void
  startListening: () => void
}

export const VoiceInput = forwardRef<VoiceInputRef, VoiceInputProps>(
  (
    {
      onTranscript,
      onAutoSend,
      disabled = false,
      className = "",
      continuousMode = false,
      autoStart = false,
      pauseWhileSpeaking = false,
      onContinuousModeToggle,
      botFinishedResponding = false,
    },
    ref,
  ) => {
    const [isListening, setIsListening] = useState(false)
    const [isSupported, setIsSupported] = useState(false)
    const [currentTranscript, setCurrentTranscript] = useState("")
    const [hasNetworkError, setHasNetworkError] = useState(false)
    const [hasPermissionError, setHasPermissionError] = useState(false)
    const [hasAudioCaptureError, setHasAudioCaptureError] = useState(false)
    const recognitionRef = useRef<any>(null)
    const onTranscriptRef = useRef(onTranscript)
    const onAutoSendRef = useRef(onAutoSend)
    const silenceTimerRef = useRef<NodeJS.Timeout | null>(null)
    const isActiveRef = useRef(false)
    const restartTimeoutRef = useRef<NodeJS.Timeout | null>(null)
    const isPausedForAvatarRef = useRef(false)
    const sessionIdRef = useRef(0)
    const isRestartScheduledRef = useRef(false)
    const userManuallyStoppedRef = useRef(false)
    const prevDisabledRef = useRef(disabled)

    useEffect(() => {
      onTranscriptRef.current = onTranscript
      onAutoSendRef.current = onAutoSend
    }, [onTranscript, onAutoSend])

    const checkMicrophonePermission = useCallback(async () => {
      try {
        if (navigator.permissions) {
          const permission = await navigator.permissions.query({ name: "microphone" as PermissionName })
          console.log("[v0] VoiceInput: Microphone permission status:", permission.state)

          if (permission.state === "denied") {
            setHasPermissionError(true)
            return false
          }
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        stream.getTracks().forEach((track) => track.stop())
        console.log("[v0] VoiceInput: Microphone access granted")
        setHasPermissionError(false)
        setHasAudioCaptureError(false)
        return true
      } catch (error) {
        console.error("[v0] VoiceInput: Microphone permission error:", error)
        setHasPermissionError(true)
        return false
      }
    }, [])

    const clearRestartTimeout = useCallback(() => {
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current)
        restartTimeoutRef.current = null
      }
      isRestartScheduledRef.current = false
    }, [])

    useEffect(() => {
      const SpeechRecognitionImpl = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognitionImpl) {
        setIsSupported(true)
        console.log("[v0] VoiceInput: Speech recognition is supported")

        if (!recognitionRef.current) {
          console.log("[v0] VoiceInput: Initializing speech recognition")
          recognitionRef.current = new SpeechRecognitionImpl()

          const recognition = recognitionRef.current
          recognition.continuous = true // Enable continuous mode
          recognition.interimResults = true
          recognition.lang = "en-US"
          recognition.maxAlternatives = 1

          recognition.onstart = () => {
            console.log("[v0] Voice input started")
            setIsListening(true)
            setHasNetworkError(false)
            setHasPermissionError(false)
            setHasAudioCaptureError(false)
            clearRestartTimeout()
          }

          recognition.onresult = (event: any) => {
            let finalTranscript = ""
            let interimTranscript = ""

            for (let i = event.resultIndex; i < event.results.length; i++) {
              const transcript = event.results[i][0].transcript
              if (event.results[i].isFinal) {
                finalTranscript += transcript
              } else {
                interimTranscript += transcript
              }
            }

            const fullTranscript = finalTranscript || interimTranscript
            setCurrentTranscript(fullTranscript)

            if (fullTranscript.trim()) {
              onTranscriptRef.current(fullTranscript.trim())
            }

            if (finalTranscript.trim() && continuousMode && onAutoSendRef.current) {
              console.log("[v0] Auto-sending message:", finalTranscript.trim())
              onAutoSendRef.current(finalTranscript.trim())
              setCurrentTranscript("")

              if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current)
                silenceTimerRef.current = null
              }
            }
          }

          recognition.onerror = (event: any) => {
            if (event.error === "aborted") {
              console.log("[v0] Speech recognition aborted (normal behavior)")
              return
            }

            if (event.error === "no-speech") {
              console.log("[v0] No speech detected")
              return
            }

            console.error("[v0] Speech recognition error:", event.error)

            if (event.error === "audio-capture") {
              console.error("[v0] Audio capture error - stopping voice input")
              setHasAudioCaptureError(true)
              isActiveRef.current = false
              setIsListening(false)
              clearRestartTimeout()
              return
            }

            if (event.error === "not-allowed") {
              console.error("[v0] Microphone permission denied")
              setHasPermissionError(true)
              isActiveRef.current = false
              setIsListening(false)
              clearRestartTimeout()
              return
            }

            if (event.error === "network") {
              setHasNetworkError(true)
              console.log("[v0] Network error detected")
              setIsListening(false)
            }
          }

          recognition.onend = () => {
            console.log("[v0] Voice input ended")
            setIsListening(false)

            if (isPausedForAvatarRef.current) {
              console.log("[v0] Voice input ended while paused for avatar speech - not restarting")
              return
            }

            if (
              continuousMode &&
              isActiveRef.current &&
              !hasPermissionError &&
              !hasAudioCaptureError &&
              !hasNetworkError &&
              !isRestartScheduledRef.current
            ) {
              console.log("[v0] Scheduling restart for continuous listening")
              isRestartScheduledRef.current = true
              clearRestartTimeout()
              restartTimeoutRef.current = setTimeout(() => {
                isRestartScheduledRef.current = false
                if (isActiveRef.current && !isListening && !isPausedForAvatarRef.current) {
                  console.log("[v0] Restarting continuous listening")
                  startContinuousListening()
                }
              }, 1000)
            }
          }
        }
      }

      return () => {
        clearRestartTimeout()
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current)
        }
        if (recognitionRef.current && isListening) {
          try {
            isActiveRef.current = false
            recognitionRef.current.abort()
          } catch (error) {
            // Ignore cleanup errors
          }
        }
      }
    }, [continuousMode, hasPermissionError, hasAudioCaptureError, hasNetworkError, clearRestartTimeout])

    const startContinuousListening = useCallback(async () => {
      const currentSessionId = ++sessionIdRef.current

      console.log("[v0] startContinuousListening called with state:", {
        hasRecognition: !!recognitionRef.current,
        isListening,
        hasPermissionError,
        hasAudioCaptureError,
        disabled,
        isPausedForAvatar: isPausedForAvatarRef.current,
        pauseWhileSpeaking,
        sessionId: currentSessionId,
      })

      if (
        !recognitionRef.current ||
        hasPermissionError ||
        hasAudioCaptureError ||
        (pauseWhileSpeaking && (disabled || isPausedForAvatarRef.current))
      ) {
        console.log("[v0] Cannot start - conditions not met")
        return
      }

      if (isListening) {
        console.log("[v0] Already listening - skipping start")
        return
      }

      try {
        const hasPermission = await checkMicrophonePermission()
        if (!hasPermission) {
          console.error("[v0] VoiceInput: Cannot start - microphone permission denied")
          return
        }

        if (currentSessionId !== sessionIdRef.current) {
          console.log("[v0] Session invalidated during permission check - aborting")
          return
        }

        console.log("[v0] VoiceInput: Starting continuous listening...")
        isActiveRef.current = true
        clearRestartTimeout()

        const recognition = recognitionRef.current

        try {
          if (recognition.state !== "inactive") {
            recognition.abort()
            await new Promise((resolve) => setTimeout(resolve, 100))
          }
        } catch (e) {
          // Ignore abort errors - they're expected
        }

        setTimeout(() => {
          if (currentSessionId === sessionIdRef.current && isActiveRef.current) {
            try {
              console.log("[v0] Actually starting speech recognition...")
              recognition.start()
            } catch (error) {
              console.error("[v0] Error starting speech recognition:", error)
              setIsListening(false)
              isActiveRef.current = false
            }
          } else {
            console.log("[v0] Session invalidated - not starting recognition")
          }
        }, 200)
      } catch (error) {
        console.error("[v0] Error in startContinuousListening setup:", error)
        setIsListening(false)
        isActiveRef.current = false
      }
    }, [
      isListening,
      checkMicrophonePermission,
      hasPermissionError,
      hasAudioCaptureError,
      clearRestartTimeout,
      pauseWhileSpeaking,
      disabled,
    ])

    const stopContinuousListening = useCallback(() => {
      if (recognitionRef.current) {
        try {
          console.log("[v0] Stopping continuous listening")
          isActiveRef.current = false
          userManuallyStoppedRef.current = true
          sessionIdRef.current++
          clearRestartTimeout()
          recognitionRef.current.stop()
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current)
            silenceTimerRef.current = null
          }
        } catch (error) {
          console.error("[v0] Error stopping speech recognition:", error)
        }
        setIsListening(false)
        setCurrentTranscript("")
        setHasNetworkError(false)
        setHasPermissionError(false)
        setHasAudioCaptureError(false)
      }
    }, [clearRestartTimeout])

    const startListening = useCallback(() => {
      if (recognitionRef.current && !isListening) {
        try {
          recognitionRef.current.start()
        } catch (error) {
          console.error("[v0] Error starting speech recognition:", error)
          setIsListening(false)
        }
      }
    }, [isListening])

    const stopListening = useCallback(() => {
      if (recognitionRef.current && isListening) {
        try {
          recognitionRef.current.stop()
        } catch (error) {
          console.error("[v0] Error stopping speech recognition:", error)
        }
        setIsListening(false)
      }
    }, [isListening])

    const handleClick = useCallback(async () => {
      if (hasNetworkError) {
        setHasNetworkError(false)
      }

      if (hasPermissionError || hasAudioCaptureError) {
        setHasPermissionError(false)
        setHasAudioCaptureError(false)
      }

      if (continuousMode) {
        if (isListening) {
          stopContinuousListening()
          onContinuousModeToggle?.(false)
        } else {
          userManuallyStoppedRef.current = false
          await startContinuousListening()
          onContinuousModeToggle?.(true)
        }
      } else {
        if (isListening) {
          stopListening()
        } else {
          const hasPermission = await checkMicrophonePermission()
          if (hasPermission) {
            startListening()
          }
        }
      }
    }, [
      isListening,
      continuousMode,
      hasNetworkError,
      hasPermissionError,
      hasAudioCaptureError,
      startListening,
      stopListening,
      startContinuousListening,
      stopContinuousListening,
      checkMicrophonePermission,
      onContinuousModeToggle,
    ])

    useImperativeHandle(
      ref,
      () => ({
        stopListening: stopContinuousListening,
        startListening: startContinuousListening,
      }),
      [stopContinuousListening, startContinuousListening],
    )

    useEffect(() => {
      if (
        autoStart &&
        continuousMode &&
        !isListening &&
        !disabled &&
        !hasPermissionError &&
        !hasAudioCaptureError &&
        !userManuallyStoppedRef.current
      ) {
        console.log("[v0] VoiceInput: Auto-starting continuous listening")
        const startTimeout = setTimeout(async () => {
          if (isSupported && recognitionRef.current && !isListening && !disabled) {
            console.log("[v0] VoiceInput: Attempting to start continuous listening")
            userManuallyStoppedRef.current = false
            await startContinuousListening()
          }
        }, 1000)

        return () => clearTimeout(startTimeout)
      } else if (disabled && isListening && continuousMode) {
        console.log("[v0] VoiceInput: Disabled - stopping continuous listening and preventing restart")
        isActiveRef.current = false
        stopContinuousListening()
      } else if (disabled && !isListening && continuousMode) {
        console.log("[v0] VoiceInput: Disabled - ensuring isActiveRef is false to prevent restart")
        isActiveRef.current = false
        clearRestartTimeout()
      }
    }, [
      autoStart,
      continuousMode,
      isListening,
      disabled,
      startContinuousListening,
      stopContinuousListening,
      isSupported,
      hasPermissionError,
      hasAudioCaptureError,
      clearRestartTimeout,
    ])

    useEffect(() => {
      if (pauseWhileSpeaking && continuousMode) {
        console.log("[v0] VoiceInput: pauseWhileSpeaking effect triggered", {
          disabled,
          isListening,
          isActiveRef: isActiveRef.current,
          isPausedForAvatar: isPausedForAvatarRef.current,
          isRestartScheduled: isRestartScheduledRef.current,
        })

        if (disabled && isListening) {
          isPausedForAvatarRef.current = true
          console.log("[v0] VoiceInput: Pausing voice input - avatar is speaking")
          clearRestartTimeout()
          try {
            if (recognitionRef.current) {
              recognitionRef.current.abort()
            }
          } catch (error) {
            console.error("[v0] VoiceInput: Error pausing for avatar speech:", error)
          }
          setIsListening(false)
        } else if (!disabled && !isListening && isPausedForAvatarRef.current) {
          isPausedForAvatarRef.current = false
          console.log("[v0] VoiceInput: Resuming voice input - avatar finished speaking")
          isRestartScheduledRef.current = true
          const resumeTimeout = setTimeout(() => {
            isRestartScheduledRef.current = false
            console.log("[v0] VoiceInput: Executing resume after timeout", {
              disabled,
              isListening,
              isPausedForAvatar: isPausedForAvatarRef.current,
            })
            if (!disabled && !isListening && !isPausedForAvatarRef.current) {
              startContinuousListening()
            } else {
              console.log("[v0] VoiceInput: Resume conditions not met, not starting")
            }
          }, 1000)

          return () => {
            clearTimeout(resumeTimeout)
            isRestartScheduledRef.current = false
          }
        }
      }
    }, [disabled, pauseWhileSpeaking, continuousMode, isListening, startContinuousListening, clearRestartTimeout])

    useEffect(() => {
      if (prevDisabledRef.current && !disabled && continuousMode && userManuallyStoppedRef.current) {
        console.log("[v0] VoiceInput: Bot finished responding - clearing manual stop flag and restarting listening")
        userManuallyStoppedRef.current = false
        // Restart continuous listening after bot finishes
        if (!isListening && !hasPermissionError && !hasAudioCaptureError) {
          const restartTimeout = setTimeout(() => {
            startContinuousListening()
          }, 500)
          return () => clearTimeout(restartTimeout)
        }
      }
      prevDisabledRef.current = disabled
    }, [disabled, continuousMode, isListening, hasPermissionError, hasAudioCaptureError, startContinuousListening])

    if (!isSupported) {
      console.log("[v0] VoiceInput: Speech recognition not supported")
      return null
    }

    return (
      <div className="flex items-center gap-1">
        <Button
          onClick={handleClick}
          size="sm"
          variant={getButtonVariant(isListening, continuousMode, hasPermissionError, hasAudioCaptureError)}
          disabled={disabled}
          className={`h-8 w-8 p-0 ${className} ${
            continuousMode && isListening ? "bg-red-500 hover:bg-red-600" : ""
          } ${hasNetworkError || hasPermissionError || hasAudioCaptureError ? "border-red-500" : ""}`}
          title={getButtonTitle(isListening, continuousMode, hasNetworkError, hasPermissionError, hasAudioCaptureError)}
        >
          {getIcon(isListening, continuousMode, hasNetworkError, hasPermissionError, hasAudioCaptureError)}
        </Button>
        {continuousMode && isListening && (
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse" />
            <span className="text-xs text-muted-foreground">Listening...</span>
          </div>
        )}
        {hasNetworkError && !isListening && (
          <div className="flex items-center gap-1">
            <span className="text-xs text-red-500">Network error</span>
          </div>
        )}
        {hasPermissionError && !isListening && (
          <div className="flex items-center gap-1">
            <span className="text-xs text-red-500">Microphone access denied</span>
          </div>
        )}
        {hasAudioCaptureError && !isListening && (
          <div className="flex items-center gap-1">
            <span className="text-xs text-red-500">Microphone unavailable</span>
          </div>
        )}
      </div>
    )
  },
)

VoiceInput.displayName = "VoiceInput"

function getButtonVariant(
  isListening: boolean,
  continuousMode: boolean,
  hasPermissionError: boolean,
  hasAudioCaptureError: boolean,
) {
  if (hasPermissionError || hasAudioCaptureError) {
    return "destructive"
  }
  if (continuousMode) {
    return isListening ? "default" : "outline"
  }
  return isListening ? "default" : "outline"
}

function getButtonTitle(
  isListening: boolean,
  continuousMode: boolean,
  hasNetworkError: boolean,
  hasPermissionError: boolean,
  hasAudioCaptureError: boolean,
) {
  if (hasPermissionError) {
    return "Microphone access denied - click to retry"
  }
  if (hasAudioCaptureError) {
    return "Microphone unavailable - check your microphone and click to retry"
  }
  if (hasNetworkError) {
    return "Network error - click to retry voice input"
  }
  if (continuousMode) {
    return isListening ? "Stop continuous listening" : "Start continuous listening"
  }
  return isListening ? "Stop listening" : "Start voice input"
}

function getIcon(
  isListening: boolean,
  continuousMode: boolean,
  hasNetworkError: boolean,
  hasPermissionError: boolean,
  hasAudioCaptureError: boolean,
) {
  if (hasPermissionError || hasAudioCaptureError) {
    return <AlertCircle className="w-3 h-3 text-red-500" />
  }
  if (hasNetworkError && !isListening) {
    return <WifiOff className="w-3 h-3 text-red-500" />
  }
  if (continuousMode && isListening) {
    return <MicOff className="w-3 h-3" />
  }
  if (isListening) {
    return <Loader2 className="w-3 h-3 animate-spin" />
  }
  return <Mic className="w-3 h-3" />
}
