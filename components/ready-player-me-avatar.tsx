"use client"

import { useRef, useState, useEffect } from "react"
import { useFrame } from "@react-three/fiber"
import { useGLTF, Text } from "@react-three/drei"
import type * as THREE from "three"

interface ReadyPlayerMeAvatarProps {
  engagement: number
  isActive: boolean
  lastEngagementChange?: number
  isThinking?: boolean
  mood?: "shy" | "neutral" | "interested" | "excited"
  aiName?: string
  avatarUrl?: string
}

export function ReadyPlayerMeAvatar({
  engagement,
  isActive,
  lastEngagementChange = 0,
  isThinking = false,
  mood = "neutral",
  aiName = "AI",
  avatarUrl = "https://models.readyplayer.me/64bfa15f0e72c63d7c3934a6.glb", // Default avatar
}: ReadyPlayerMeAvatarProps) {
  const groupRef = useRef<THREE.Group>(null)
  const avatarRef = useRef<THREE.Group>(null)
  const glowRef = useRef<THREE.Mesh>(null)

  const [currentMood, setCurrentMood] = useState<string>("neutral")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load the Ready Player Me avatar
  const { scene, error: gltfError } = useGLTF(avatarUrl, true)

  useEffect(() => {
    if (gltfError) {
      console.error("[v0] Ready Player Me avatar loading error:", gltfError)
      setError("Failed to load avatar")
      setIsLoading(false)
    } else if (scene) {
      console.log("[v0] Ready Player Me avatar loaded successfully")
      setIsLoading(false)
      setError(null)
    }
  }, [scene, gltfError])

  const getAvatarColor = () => {
    if (isThinking) return "#8B5CF6" // Purple for thinking
    if (engagement > 80) return "#10B981" // Green for high engagement
    if (engagement > 60) return "#3B82F6" // Blue for good engagement
    if (engagement > 40) return "#F59E0B" // Orange for medium engagement
    if (mood === "shy") return "#EC4899" // Pink for shy
    return "#6B7280" // Gray for neutral/low engagement
  }

  useEffect(() => {
    let newMood = "neutral"
    if (isThinking) newMood = "thinking"
    else if (engagement > 80) newMood = "excited"
    else if (engagement > 60) newMood = "happy"
    else if (engagement < 30) newMood = "shy"

    setCurrentMood(newMood)
  }, [engagement, mood, isThinking])

  useFrame((state, delta) => {
    if (!isActive) return

    const time = state.clock.elapsedTime
    const engagementIntensity = engagement / 100

    if (groupRef.current) {
      const floatIntensity = 0.05 + engagementIntensity * 0.1
      groupRef.current.position.y = Math.sin(time * 1.2) * floatIntensity
      groupRef.current.rotation.z = Math.sin(time * 0.8) * 0.02
    }

    if (avatarRef.current) {
      const breathe = 1 + Math.sin(time * 2) * 0.01
      avatarRef.current.scale.setScalar(breathe)
    }

    if (glowRef.current) {
      const glowIntensity = 0.3 + engagementIntensity * 0.7
      glowRef.current.scale.setScalar(1 + Math.sin(time * 3) * 0.1 * glowIntensity)
      ;(glowRef.current.material as THREE.MeshBasicMaterial).opacity = 0.05 + engagementIntensity * 0.15
    }
  })

  const avatarColor = getAvatarColor()

  if (error) {
    return (
      <group ref={groupRef} position={[0, 0, 0]}>
        <Text position={[0, 0, 0]} fontSize={0.3} color="#EF4444" anchorX="center" anchorY="middle">
          Avatar Error
        </Text>
        <Text position={[0, -0.5, 0]} fontSize={0.15} color="#6B7280" anchorX="center" anchorY="middle">
          {error}
        </Text>
      </group>
    )
  }

  if (isLoading) {
    return (
      <group ref={groupRef} position={[0, 0, 0]}>
        <Text position={[0, 0, 0]} fontSize={0.3} color={avatarColor} anchorX="center" anchorY="middle">
          Loading Avatar...
        </Text>
      </group>
    )
  }

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <group ref={avatarRef} position={[0, -1, 0]} scale={[1.5, 1.5, 1.5]}>
        {scene && <primitive object={scene.clone()} />}

        {/* Glow effect */}
        <mesh ref={glowRef} position={[0, 1, -0.5]}>
          <circleGeometry args={[1.2, 32]} />
          <meshBasicMaterial color={avatarColor} transparent opacity={0.1} />
        </mesh>
      </group>

      {/* Thinking bubbles */}
      {isThinking && (
        <group position={[0, 1.5, 0]}>
          <mesh position={[-0.15, 0, 0]}>
            <sphereGeometry args={[0.04]} />
            <meshStandardMaterial color={avatarColor} emissive={avatarColor} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.05]} />
            <meshStandardMaterial color={avatarColor} emissive={avatarColor} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.15, 0, 0]}>
            <sphereGeometry args={[0.06]} />
            <meshStandardMaterial color={avatarColor} emissive={avatarColor} emissiveIntensity={0.5} />
          </mesh>
        </group>
      )}

      {/* Name and status text */}
      <Text position={[0, -2.2, 0]} fontSize={0.25} color={avatarColor} anchorX="center" anchorY="middle">
        {aiName}
      </Text>

      <Text position={[0, -2.45, 0]} fontSize={0.12} color="#6B7280" anchorX="center" anchorY="middle">
        {Math.round(engagement)}% engaged • {currentMood}
      </Text>
    </group>
  )
}

// Preload the default avatar
useGLTF.preload("https://models.readyplayer.me/64bfa15f0e72c63d7c3934a6.glb")
