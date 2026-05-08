export async function GET() {
  return Response.json({
    status: "ok",
    service: "verifier-web",
  });
}
