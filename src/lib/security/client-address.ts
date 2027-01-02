/**
 * The visitor's address, which the API uses to limit attempts. Visitors can write anything
 * in X-Forwarded-For, and each proxy adds the address it was called from at the end. So
 * only as many entries count as there are proxies of ours (`proxies`) in front of this
 * server; without one, it is the address of the connection itself.
 */
export function clientAddress(
  forwardedFor: string | string[] | undefined,
  connection: string | undefined,
  proxies: number,
): string | undefined {
  const entries = String(forwardedFor ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  const chain = connection ? [...entries, connection] : entries;
  return chain.at(-1 - proxies) ?? chain[0];
}

/** TRUST_PROXY: the number of proxies in front of this server, 0 unless set. */
export function proxyCount(setting: string | undefined): number {
  return /^\d+$/.test(setting?.trim() ?? '') ? Number(setting) : 0;
}
