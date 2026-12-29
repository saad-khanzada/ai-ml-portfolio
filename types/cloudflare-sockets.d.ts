// The small part of the Cloudflare runtime API that lib/email/cloudflareSocket.ts uses.
declare module 'cloudflare:sockets' {
  export function connect(
    address: {hostname: string; port: number},
    options: {secureTransport: 'on' | 'off' | 'starttls'; allowHalfOpen: boolean},
  ): {
    readable: ReadableStream<Uint8Array>
    writable: WritableStream<Uint8Array>
    opened: Promise<unknown>
    closed: Promise<void>
    close(): Promise<void>
  }
}
