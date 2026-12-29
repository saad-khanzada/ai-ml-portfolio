import {connect} from 'cloudflare:sockets'
import {Buffer} from 'node:buffer'
import {Duplex} from 'node:stream'

/**
 * Opens an encrypted connection with Cloudflare's own socket API and presents it
 * as a Node.js stream for Nodemailer. Only for functions/ (Cloudflare Pages).
 *
 * node:tls cannot be used there: the Wrangler version that Pages uses to bundle
 * functions replaces it with an empty stub, so no connection would ever open.
 */
export async function connectSecureOnCloudflare(host: string, port: number): Promise<Duplex> {
  const socket = connect({hostname: host, port}, {secureTransport: 'on', allowHalfOpen: false})
  socket.closed.catch(() => {}) // Errors reach us through reading and writing.
  await socket.opened

  const reader = socket.readable.getReader()
  const writer = socket.writable.getWriter()
  let idleTimer: ReturnType<typeof setTimeout> | undefined
  let idleMs = 0
  const active = () => {
    clearTimeout(idleTimer)
    if (idleMs > 0) idleTimer = setTimeout(() => stream.emit('timeout'), idleMs)
  }

  const stream = new Duplex({
    read() {
      reader.read().then(({done, value}) => {
        active()
        stream.push(done ? null : Buffer.from(value))
      }, (error) => stream.destroy(error))
    },
    write(chunk, _encoding, callback) {
      active()
      writer.write(chunk).then(() => callback(), callback)
    },
    final(callback) {
      writer.close().then(() => callback(), () => callback())
    },
    destroy(error, callback) {
      idleMs = 0
      clearTimeout(idleTimer)
      socket.close().then(() => callback(error), () => callback(error))
    },
  })

  // Nodemailer expects setTimeout() of a net.Socket, which emits "timeout" when idle.
  return Object.assign(stream, {
    setTimeout(milliseconds: number) {
      idleMs = milliseconds
      active()
      return stream
    },
  })
}
