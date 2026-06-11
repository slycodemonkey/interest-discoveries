export async function GET() {
  console.log("[v0] Test API route called successfully")
  return Response.json({
    status: "success",
    message: "Test API route is working",
    timestamp: new Date().toISOString(),
  })
}

export async function POST() {
  console.log("[v0] Test API POST route called successfully")
  return Response.json({
    status: "success",
    message: "Test API POST route is working",
    timestamp: new Date().toISOString(),
  })
}
