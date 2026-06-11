export interface CreatifyVideoRequest {
  text: string
  avatar_id?: string
  voice_settings?: {
    emotion?: string
    pace?: "slow" | "normal" | "fast"
    energy?: string
  }
  video_settings?: {
    format?: "mp4" | "webm"
    quality?: "standard" | "high" | "premium"
    background?: "transparent" | "solid" | "custom"
  }
  style_modifiers?: {
    body_language?: string
    facial_expression?: string
    engagement_level?: number
  }
}

export interface CreatifyVideoResponse {
  success: boolean
  job_id: string
  video_url?: string
  status: "queued" | "processing" | "completed" | "failed"
  estimated_completion?: string
  error?: string
}

export interface CreatifyStatusResponse {
  job_id: string
  status: "queued" | "processing" | "completed" | "failed"
  video_url?: string
  progress?: number
  error_message?: string
  created_at: string
  completed_at?: string
}

export interface AvatarGenerationOptions {
  emotion: "shy" | "neutral" | "interested" | "excited"
  engagement: number
  avatarId?: string
  text: string
}
