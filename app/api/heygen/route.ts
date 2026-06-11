import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] HeyGen API: Received request")
    const { action, text, emotion = "neutral", voice_id, avatar_name, session_token } = await request.json()
    console.log("[v0] HeyGen API: Request data:", {
      action,
      emotion,
      voice_id,
      avatar_name,
      session_token: session_token ? "present" : "missing",
    })

    const apiKey = process.env.HEYGEN_API_KEY
    if (!apiKey) {
      console.error("[v0] HeyGen API: API key not configured")
      return NextResponse.json({ error: "HeyGen API key not configured" }, { status: 500 })
    }

    console.log("[v0] HeyGen API: API key found, length:", apiKey.length)

    if (action === "list_avatars") {
      console.log("[v0] HeyGen API: Fetching available avatars")

      const response = await fetch("https://api.heygen.com/v1/streaming.list", {
        method: "GET",
        headers: {
          "X-Api-Key": apiKey,
          accept: "application/json",
        },
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[v0] HeyGen API: List avatars error:", errorText)
        return NextResponse.json({ error: "Failed to fetch avatars", details: errorText }, { status: response.status })
      }

      const data = await response.json()
      console.log("[v0] HeyGen API: Available avatars:", data.data?.length || 0)

      return NextResponse.json({
        success: true,
        data: data.data || [],
      })
    }

    if (action === "list_voices") {
      console.log("[v0] HeyGen API: Fetching available voices")

      const response = await fetch("https://api.heygen.com/v2/voices", {
        method: "GET",
        headers: {
          "X-Api-Key": apiKey,
          accept: "application/json",
        },
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[v0] HeyGen API: List voices error:", errorText)
        return NextResponse.json({ error: "Failed to fetch voices", details: errorText }, { status: response.status })
      }

      const data = await response.json()
      console.log("[v0] HeyGen API: Available voices:", data.data?.length || 0)

      return NextResponse.json({
        success: true,
        data: data.data || [],
      })
    }

    if (action === "get_token") {
      console.log("[v0] HeyGen API: Creating access token for SDK")

      const tokenResponse = await fetch("https://api.heygen.com/v1/streaming.create_token", {
        method: "POST",
        headers: {
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
          accept: "application/json",
        },
      })

      console.log("[v0] HeyGen API: Token response status:", tokenResponse.status)

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text()
        console.error("[v0] HeyGen API: Token error response:", errorText)
        return NextResponse.json(
          {
            error: "Failed to create HeyGen token",
            details: errorText,
          },
          { status: tokenResponse.status },
        )
      }

      const tokenData = await tokenResponse.json()
      console.log("[v0] HeyGen API: Token success response:", tokenData)

      if (!tokenData.data?.token) {
        console.error("[v0] HeyGen API: No token in response:", tokenData)
        return NextResponse.json({ error: "No token received from HeyGen" }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        data: {
          token: tokenData.data.token,
        },
      })
    }

    if (action === "create_session") {
      console.log("[v0] HeyGen API: Creating streaming session")

      const tokenRequestBody = {
        quality: "high",
        //avatar_name: avatar_name || "josh_lite3_20230714",
      }

      console.log("[v0] HeyGen API: Token request body:", tokenRequestBody)

      const tokenResponse = await fetch("https://api.heygen.com/v1/streaming.create_token", {
        method: "POST",
        headers: {
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        //body: JSON.stringify(tokenRequestBody),
      })

      console.log("[v0] HeyGen API: Token response status:", tokenResponse.status)

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text()
        console.error("[v0] HeyGen API: Token error response:", errorText)
        return NextResponse.json(
          {
            error: "Failed to create HeyGen token",
            details: errorText,
          },
          { status: tokenResponse.status },
        )
      }

      const tokenData = await tokenResponse.json()
      console.log("[v0] HeyGen API: Token success response:", tokenData)

      if (!tokenData.data?.token) {
        console.error("[v0] HeyGen API: No token in response:", tokenData)
        return NextResponse.json({ error: "No token received from HeyGen" }, { status: 500 })
      }

      const sessionRequestBody = {
        quality: "medium",
        voice: {
          rate: 1,
        },
        video_encoding: "VP8",
        disable_idle_timeout: false,
        version: "v2",
        stt_settings: {
          provider: "deepgram",
          confidence: 0.55,
        },
        activity_idle_timeout: 120,
        //        avatar_name: avatar_name || "josh_lite3_20230714",
      }

      console.log("[v0] HeyGen API: Session request body:", sessionRequestBody)

      const sessionResponse = await fetch("https://api.heygen.com/v1/streaming.new", {
        method: "POST",
        headers: {
          // Authorization: `Bearer ${tokenData.data.token}`,
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(sessionRequestBody),
      })

      console.log("[v0] HeyGen API: Session response status:", sessionResponse.status)

      if (!sessionResponse.ok) {
        const errorText = await sessionResponse.text()
        console.error("[v0] HeyGen API: Session error response:", errorText)
        return NextResponse.json(
          {
            error: "Failed to create HeyGen session",
            details: errorText,
          },
          { status: sessionResponse.status },
        )
      }

      const sessionData = await sessionResponse.json()
      console.log("[v0] HeyGen API: Session success response:", sessionData)

      const sessionId = sessionData.data?.session_id || sessionData.session_id
      const accessToken = sessionData.data?.access_token

      if (!sessionId) {
        console.error("[v0] HeyGen API: No session_id in response:", sessionData)
        return NextResponse.json({ error: "No session_id received from HeyGen" }, { status: 500 })
      }

      if (!accessToken) {
        console.error("[v0] HeyGen API: No access_token in response:", sessionData)
        return NextResponse.json({ error: "No access_token received from HeyGen" }, { status: 500 })
      }

      console.log("[v0] HeyGen API: Starting streaming session:", sessionId)

      const startRequestBody = {
        session_id: sessionId,
      }

      console.log("[v0] HeyGen API: Start request body:", {
        session_id: sessionId,
      })

      const startResponse = await fetch("https://api.heygen.com/v1/streaming.start", {
        method: "POST",
        headers: {
          // Authorization: `Bearer ${accessToken}`,
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(startRequestBody),
      })

      console.log("[v0] HeyGen API: Start response status:", startResponse.status)

      if (!startResponse.ok) {
        const errorText = await startResponse.text()
        console.error("[v0] HeyGen API: Start error response:", errorText)
        return NextResponse.json(
          {
            error: "Failed to start HeyGen session",
            details: errorText,
          },
          { status: startResponse.status },
        )
      }

      const startData = await startResponse.json()
      console.log("[v0] HeyGen API: Start success response:", startData)

      console.log(
        "[v0] HeyGen API: Session created and started successfully, ready for tasks:",
        sessionId.substring(0, 20) + "...",
      )

      return NextResponse.json({
        success: true,
        data: {
          data: {
            token: sessionId,
            session_id: sessionId,
            access_token: accessToken,
            websocket_url: sessionData.data?.url,
          },
        },
      })
    }

    if (action === "speak") {
      console.log("[v0] HeyGen API: Processing speak request")

      if (!session_token) {
        console.error("[v0] HeyGen API: Session token missing for speak action")
        return NextResponse.json({ error: "Session token required for speak action" }, { status: 400 })
      }

      if (!text || text.trim().length === 0) {
        console.error("[v0] HeyGen API: Text missing for speak action")
        return NextResponse.json({ error: "Text required for speak action" }, { status: 400 })
      }

      console.log("[v0] HeyGen API: Making speak request to HeyGen streaming API")
      console.log("[v0] HeyGen API: Text to speak:", text.substring(0, 100) + (text.length > 100 ? "..." : ""))

      const speakRequestBody = {
        session_id: session_token,
        text: text.trim(),
        task_type: "repeat",
      }

      console.log("[v0] HeyGen API: Speak request body:", {
        ...speakRequestBody,
        session_id: speakRequestBody.session_id.substring(0, 20) + "...",
      })

      const response = await fetch("https://api.heygen.com/v1/streaming.task", {
        method: "POST",
        headers: {
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(speakRequestBody),
      })

      console.log("[v0] HeyGen API: Speak response status:", response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[v0] HeyGen API: Speak error response:", errorText)
        return NextResponse.json(
          {
            error: "Failed to make avatar speak",
            details: errorText,
          },
          { status: response.status },
        )
      }

      const data = await response.json()
      console.log("[v0] HeyGen API: Speak success response:", data)

      return NextResponse.json({
        success: true,
        data,
        message: "Avatar is now speaking the text with lipsync and voice synthesis",
      })
    }

    if (action === "stop_session") {
      console.log("[v0] HeyGen API: Processing stop session request")

      if (!session_token) {
        console.error("[v0] HeyGen API: Session token missing for stop action")
        return NextResponse.json({ error: "Session token required for stop action" }, { status: 400 })
      }

      console.log("[v0] HeyGen API: Stopping streaming session:", session_token.substring(0, 20) + "...")

      const stopRequestBody = {
        session_id: session_token,
      }

      const response = await fetch("https://api.heygen.com/v1/streaming.stop", {
        method: "POST",
        headers: {
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stopRequestBody),
      })

      console.log("[v0] HeyGen API: Stop response status:", response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("[v0] HeyGen API: Stop error response:", errorText)
        return NextResponse.json(
          {
            error: "Failed to stop streaming session",
            details: errorText,
          },
          { status: response.status },
        )
      }

      const data = await response.json()
      console.log("[v0] HeyGen API: Stop success response:", data)

      return NextResponse.json({
        success: true,
        data,
        message: "Streaming session stopped successfully",
      })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("[v0] HeyGen API: Unexpected error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
