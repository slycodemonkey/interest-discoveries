"use client"

import { useRef, useState, useEffect } from "react"
import { useFrame } from "@react-three/fiber"
import { Text, RoundedBox } from "@react-three/drei"
import type * as THREE from "three"

interface AICharacterProps {
  engagement: number
  isActive: boolean
  lastEngagementChange?: number
  isThinking?: boolean
  mood?: "shy" | "neutral" | "interested" | "excited"
  aiName?: string
}

export function AICharacter({
  engagement,
  isActive,
  lastEngagementChange = 0,
  isThinking = false,
  mood = "neutral",
  aiName = "AI",
}: AICharacterProps) {
  const groupRef = useRef<THREE.Group>(null)
  const avatarRef = useRef<THREE.Group>(null)
  const leftEyeRef = useRef<THREE.Mesh>(null)
  const rightEyeRef = useRef<THREE.Mesh>(null)
  const mouthRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)

  const [currentMood, setCurrentMood] = useState<string>("neutral")
  const [blinkTimer, setBlinkTimer] = useState(0)

  const getAvatarColor = () => {
    if (isThinking) return "#8B5CF6" // Purple for thinking
    if (engagement > 80) return "#10B981" // Green for high engagement
    if (engagement > 60) return "#3B82F6" // Blue for good engagement
    if (engagement > 40) return "#F59E0B" // Orange for medium engagement
    if (mood === "shy") return "#EC4899" // Pink for shy
    return "#6B7280" // Gray for neutral/low engagement
  }

  const getMouthShape = () => {
    if (isThinking) return { width: 0.3, height: 0.05, curve: 0 }
    if (engagement > 70) return { width: 0.5, height: 0.15, curve: 0.3 } // Happy smile
    if (engagement > 40) return { width: 0.4, height: 0.1, curve: 0.1 } // Slight smile
    if (mood === "shy") return { width: 0.25, height: 0.08, curve: 0.05 }
    return { width: 0.3, height: 0.05, curve: 0 } // Neutral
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
      const floatIntensity = 0.1 + engagementIntensity * 0.15
      groupRef.current.position.y = Math.sin(time * 1.2) * floatIntensity
      groupRef.current.rotation.z = Math.sin(time * 0.8) * 0.05
    }

    if (avatarRef.current) {
      const breathe = 1 + Math.sin(time * 2) * 0.02
      avatarRef.current.scale.setScalar(breathe)
    }

    setBlinkTimer((prev) => prev + delta)
    const shouldBlink = Math.sin(blinkTimer * 1.5) > 0.95
    const eyeScale = shouldBlink ? 0.1 : 1

    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScale
      rightEyeRef.current.scale.y = eyeScale
    }

    if (glowRef.current) {
      const glowIntensity = 0.3 + engagementIntensity * 0.7
      glowRef.current.scale.setScalar(1 + Math.sin(time * 3) * 0.1 * glowIntensity)
      ;(glowRef.current.material as THREE.MeshBasicMaterial).opacity = 0.1 + engagementIntensity * 0.2
    }
  })

  const avatarColor = getAvatarColor()
  const mouthShape = getMouthShape()

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <group ref={avatarRef}>
        <RoundedBox args={[1.2, 1.5, 0.3]} radius={0.3} smoothness={4} position={[0, 0, 0]}>
          <meshStandardMaterial
            color={avatarColor}
            roughness={0.2}
            metalness={0.1}
            emissive={avatarColor}
            emissiveIntensity={0.1}
          />
        </RoundedBox>

        <mesh ref={glowRef} position={[0, 0, -0.2]}>
          <circleGeometry args={[1.2, 32]} />
          <meshBasicMaterial color={avatarColor} transparent opacity={0.2} />
        </mesh>

        <mesh ref={leftEyeRef} position={[-0.25, 0.2, 0.16]}>
          <capsuleGeometry args={[0.08, 0.15, 4, 8]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.25, 0.2, 0.16]}>
          <capsuleGeometry args={[0.08, 0.15, 4, 8]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>

        <mesh position={[-0.25, 0.2, 0.17]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial color="#1F2937" />
        </mesh>
        <mesh position={[0.25, 0.2, 0.17]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial color="#1F2937" />
        </mesh>

        <mesh ref={mouthRef} position={[0, -0.15, 0.16]}>
          <capsuleGeometry args={[mouthShape.width / 2, mouthShape.height, 4, 8]} />
          <meshStandardMaterial color="#1F2937" />
        </mesh>

        <mesh position={[0, -0.6, 0.16]}>
          <boxGeometry args={[0.6, 0.02, 0.01]} />
          <meshStandardMaterial color={avatarColor} emissive={avatarColor} emissiveIntensity={0.3} />
        </mesh>
      </group>

      {isThinking && (
        <group position={[0, 1.2, 0]}>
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

      <Text
        position={[0, -1.2, 0]}
        fontSize={0.25}
        color={avatarColor}
        anchorX="center"
        anchorY="middle"
        font="/fonts/Geist-Bold.ttf"
      >
        {aiName}
      </Text>

      <Text
        position={[0, -1.45, 0]}
        fontSize={0.12}
        color="#6B7280"
        anchorX="center"
        anchorY="middle"
        font="/fonts/Geist-Regular.ttf"
      >
        {Math.round(engagement)}% engaged • {currentMood}
      </Text>
    </group>
  )
}
