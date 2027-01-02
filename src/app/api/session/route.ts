import { endSession, getCurrentUser, getFreshAccessToken } from '@/lib/auth/session';
import { isTrustedRequest } from '@/lib/security/same-origin';

const headers = { 'Cache-Control': 'no-store' };

/** Who is signed in. Guests get `{ user: null }` rather than a 401. */
export async function GET() {
  try {
    const token = await getFreshAccessToken();
    return Response.json({ user: token ? await getCurrentUser() : null }, { headers });
  } catch {
    return Response.json({ user: null }, { status: 502, headers });
  }
}

/** Sign out. */
export async function DELETE(request: Request) {
  if (!isTrustedRequest(request)) return new Response(null, { status: 403, headers });
  await endSession();
  return new Response(null, { status: 204, headers });
}
