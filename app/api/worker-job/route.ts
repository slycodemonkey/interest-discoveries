import { AccessToken } from "livekit-server-sdk";

export async function GET() {
  const at = new AccessToken(process.env.LIVEKIT_API_KEY!, process.env.LIVEKIT_API_SECRET!, {
    identity: "test-job",
  });
  at.addGrant({ roomJoin: true, room: "avatar-test" });

  return Response.json({
    roomUrl: process.env.LIVEKIT_URL,
    token: at.toJwt(),
  });
}
