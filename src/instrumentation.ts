/**
 * Next.js keeps an X-Forwarded-For header that the visitor sent, and does not tell a page
 * the address of the connection. So the header is corrected here, before Next.js sees the
 * request. forwardedFor() passes it on to the API.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const [{ subscribe }, { clientAddress, proxyCount }] = await Promise.all([
    import('node:diagnostics_channel'),
    import('@/lib/security/client-address'),
  ]);
  const proxies = proxyCount(process.env.TRUST_PROXY);
  subscribe('http.server.request.start', (message) => {
    const { request } = message as { request: import('node:http').IncomingMessage };
    const { headers, socket } = request;
    const address = clientAddress(headers['x-forwarded-for'], socket.remoteAddress, proxies);
    if (address) headers['x-forwarded-for'] = address;
    else delete headers['x-forwarded-for'];
  });
}
