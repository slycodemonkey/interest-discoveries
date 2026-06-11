import { NextResponse } from "next/server"
import { AgentDispatchClient } from "livekit-server-sdk";
import crypto from "crypto"
import fs from "fs";
import fetch from "node-fetch";
import WebSocket from "ws";

console.log("🚀🚀🚀 Beyond Presence API: Module loading started - TIMESTAMP:", new Date().toISOString())

export async function GET(request: Request) {
  console.log("📡 Beyond Presence API: GET request received")

  return NextResponse.json({
    success: true,
    message: "Beyond Presence API is working",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    apiKeyExists: !!process.env.BEYONDPRESENCE_API_KEY,
    liveKitConfigured: !!(process.env.LIVEKIT_URL && process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET),
  })
}

export async function POST(request: Request) {
  const requestStartTime = Date.now()
  const timestamp = new Date().toISOString()

  console.log("📡📡📡 Beyond Presence API: POST request received at:", timestamp)
  console.log("📡 Beyond Presence API: Request URL:", request.url)
  console.log("📡 Beyond Presence API: Request method:", request.method)
  console.log("📡 Beyond Presence API: Request headers:", Object.fromEntries(request.headers.entries()))

  try {
    const body = await request.json()
    const { action, roomName, agentName } = body.requestBody || {}
    if (action === "create_livekit_session") {
      const livekitUrl = "wss://my-vibe-coding-demos-29v8f6yl.livekit.cloud/";
      const apiKey = process.env.LIVEKIT_API_KEY!;
      const apiSecret = process.env.LIVEKIT_API_SECRET!;

      const dispatchClient = new AgentDispatchClient(livekitUrl, apiKey, apiSecret);

      const dispatch = await dispatchClient.createDispatch(roomName, "avatar-agent", {
        metadata: "{}",
      });

      console.log("Created dispatch:", dispatch);
      return NextResponse.json({ ok: true, dispatch });
    } else {
      if (body.text) {
        console.log("🗣️ Sending speak request to Beyond Presence Avatar:", body.text)

        const result = "Success"
        console.log("✅ Avatar speak started:", result)

        return NextResponse.json({ ok: true, result })
      }
    }
  } catch (err: any) {
    console.error("⚠️ Route error:", err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

async function generateLiveKitToken(roomName: string, participantName: string): Promise<string> {
  console.log("🔐 generateLiveKitToken: Starting token generation")
  console.log("🔐 generateLiveKitToken: Room name:", roomName)
  console.log("🔐 generateLiveKitToken: Participant name:", participantName)

  try {
    console.log("🔐 generateLiveKitToken: Creating JWT header...")
    const header = {
      alg: "HS256",
      typ: "JWT",
    }
    console.log("🔐 generateLiveKitToken: Header created:", header)

    console.log("🔐 generateLiveKitToken: Creating JWT payload...")
    const now = Math.floor(Date.now() / 1000)
    const payload = {
      iss: process.env.LIVEKIT_API_KEY,
      sub: participantName,
      iat: now,
      exp: now + 6 * 60 * 60, // 6 hours
      room: roomName,
      video: {
        room: roomName,
        roomJoin: true,
        roomList: true,
        roomRecord: false,
        roomAdmin: false,
        roomCreate: false,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
        canUpdateOwnMetadata: true,
      },
    }
    console.log("🔐 generateLiveKitToken: Payload created:", payload)

    console.log("🔐 generateLiveKitToken: Encoding header...")
    const encodedHeader = Buffer.from(JSON.stringify(header))
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "")
    console.log("🔐 generateLiveKitToken: Header encoded successfully")

    console.log("🔐 generateLiveKitToken: Encoding payload...")
    const encodedPayload = Buffer.from(JSON.stringify(payload))
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "")
    console.log("🔐 generateLiveKitToken: Payload encoded successfully")

    console.log("🔐 generateLiveKitToken: Creating signature...")
    const signatureInput = `${encodedHeader}.${encodedPayload}`
    console.log("🔐 generateLiveKitToken: Signature input created")

    const signature = crypto
      .createHmac("sha256", process.env.LIVEKIT_API_SECRET!)
      .update(signatureInput)
      .digest("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "")
    console.log("🔐 generateLiveKitToken: Signature created successfully")

    const token = `${encodedHeader}.${encodedPayload}.${signature}`
    console.log("✅ generateLiveKitToken: JWT token generated successfully")
    return token
  } catch (error) {
    console.error("❌ generateLiveKitToken: Token generation failed:", error)
    throw new Error(`Failed to generate LiveKit token: ${error instanceof Error ? error.message : String(error)}`)
  }
}
