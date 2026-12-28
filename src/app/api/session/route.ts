import { clearSession, getCurrentUser, getFreshAccessToken } from '@/lib/auth/session';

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
export async function DELETE() {
  await clearSession();
  return new Response(null, { status: 204, headers });
}
