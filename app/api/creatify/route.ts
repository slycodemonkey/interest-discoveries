import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { text, emotion = "neutral", engagement = 50, avatarId = "default" } = await request.json()

    console.log("[v0] Creatify API: Generating video for text:", text.substring(0, 100))
    console.log("[v0] Creatify API: Emotion:", emotion, "Engagement:", engagement)

    if (!process.env.CREATIFY_API_KEY) {
      console.error("[v0] Creatify API: Missing API key")
      return NextResponse.json({ error: "Creatify API key not configured" }, { status: 500 })
    }

    // Map engagement level to avatar behavior
    const getAvatarStyle = (engagement: number, emotion: string) => {
      if (engagement > 80) return "enthusiastic"
      if (engagement > 60) return "engaged"
      if (engagement > 40) return "neutral"
      if (emotion === "shy") return "shy"
      return "reserved"
    }

    const avatarStyle = getAvatarStyle(engagement, emotion)

    // Create video generation request
    const response = await fetch("https://api.creatify.ai/v1/avatar/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.CREATIFY_API_KEY}`,
      },
      body: JSON.stringify({
        text: text.trim(),
        avatar_id: avatarId,
        voice_settings: {
          emotion: emotion,
          pace: engagement > 60 ? "normal" : "slow",
          energy: avatarStyle,
        },
        video_settings: {
          format: "mp4",
          quality: "standard",
          background: "transparent",
        },
        style_modifiers: {
          body_language: avatarStyle,
          facial_expression: emotion,
          engagement_level: Math.round(engagement / 20), // Convert to 1-5 scale
        },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] Creatify API error:", response.status, errorText)
      return NextResponse.json({ error: `Creatify API error: ${response.status}` }, { status: response.status })
    }

    const result = await response.json()
    console.log("[v0] Creatify API: Video generation initiated, job ID:", result.job_id)

    return NextResponse.json({
      success: true,
      job_id: result.job_id,
      video_url: result.video_url, // May be null if still processing
      status: result.status,
      estimated_completion: result.estimated_completion,
    })
  } catch (error) {
    console.error("[v0] Creatify API error:", error)
    return NextResponse.json({ error: "Failed to generate avatar video" }, { status: 500 })
  }
}

// GET endpoint to check video generation status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const jobId = searchParams.get("job_id")

    if (!jobId) {
      return NextResponse.json({ error: "Missing job_id parameter" }, { status: 400 })
    }

    if (!process.env.CREATIFY_API_KEY) {
      return NextResponse.json({ error: "Creatify API key not configured" }, { status: 500 })
    }

    const response = await fetch(`https://api.creatify.ai/v1/avatar/status/${jobId}`, {
      headers: {
        Authorization: `Bearer ${process.env.CREATIFY_API_KEY}`,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] Creatify status check error:", response.status, errorText)
      return NextResponse.json({ error: `Creatify API error: ${response.status}` }, { status: response.status })
    }

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Creatify status check error:", error)
    return NextResponse.json({ error: "Failed to check video status" }, { status: 500 })
  }
}
