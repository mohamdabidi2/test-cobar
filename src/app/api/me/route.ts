import { auth } from "@clerk/nextjs/server";

export async function GET() {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string } | undefined)?.role;

  return new Response(
    JSON.stringify({ id: userId || null, role: role || null }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}
