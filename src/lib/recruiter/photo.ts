/** Uploaded photos are paths on the API, which the browser reaches through the proxy. */
export function photoSrc(url: string): string {
  return url.startsWith('/') ? `/api/backend${url}` : url;
}

export const isUploaded = (url: string | null | undefined) => Boolean(url?.startsWith('/'));
