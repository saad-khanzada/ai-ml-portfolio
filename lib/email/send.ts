// Server code only: never import this file from a client component.
// (No 'server-only' import here, because Cloudflare Functions cannot load it.)
import type {Socket} from 'node:net'
import type {Duplex} from 'node:stream'
import {connect as tlsConnect} from 'node:tls'
import nodemailer, {type Transporter} from 'nodemailer'

/*
 * Sends website contact emails through Gmail SMTP using an App Password.
 * Required server-side environment variables (never exposed to the browser):
 *   SMTP_USER   the Gmail address, e.g. saadkabeer.ai@gmail.com
 *   SMTP_PASS   a 16-character Google App Password (not the account password)
 * Optional: SMTP_HOST (default smtp.gmail.com), SMTP_PORT (default 465),
 *           CONTACT_TO_EMAIL (default SMTP_USER), CONTACT_FROM_NAME.
 * Credentials and provider responses are never logged or returned to clients.
 */

export type MailMessage = {
  to: string
  subject: string
  text: string
  html: string
  replyTo?: string
}

export type MailResult =
  | {ok: true; id: string | null}
  | {ok: false; reason: string}

function env(name: string): string | undefined {
  const value = process.env[name]?.trim()
  return value ? value : undefined
}

export function isMailConfigured(): boolean {
  return Boolean(env('SMTP_USER') && env('SMTP_PASS'))
}

/** Where inquiry notifications are delivered. */
export function inquiryRecipient(): string | undefined {
  return env('CONTACT_TO_EMAIL') ?? env('SMTP_USER')
}

function sender(): string {
  const name = (env('CONTACT_FROM_NAME') ?? 'Saad Kabeer').replace(/["\r\n]/g, '')
  return `"${name}" <${env('SMTP_USER')}>`
}

type SecureConnector = (host: string, port: number) => Promise<Duplex>
type SocketCallback = (error: Error | null, socket?: {connection: Socket; secured: true}) => void

/** Connects by host name, so that the certificate is checked against the name. */
const connectSecureOnNode: SecureConnector = (host, port) =>
  new Promise((resolve, reject) => {
    const socket = tlsConnect({host, port, servername: host})
    socket.once('secureConnect', () => {
      socket.off('error', reject)
      resolve(socket)
    })
    socket.once('error', reject)
  })

let connectSecure = connectSecureOnNode

/** Cloudflare needs its own way to open a connection (lib/email/cloudflareSocket.ts). */
export function setSecureConnector(connector: SecureConnector) {
  connectSecure = connector
}

function openSecureSocket(host: string, port: number, callback: SocketCallback) {
  let finished = false
  const timer = setTimeout(() => {
    finished = true
    callback(Object.assign(new Error('Connection timeout'), {code: 'ETIMEDOUT'}))
  }, 10_000)
  connectSecure(host, port).then((connection) => {
    if (finished) {
      connection.destroy()
      return
    }
    finished = true
    clearTimeout(timer)
    // Nodemailer only uses the stream methods and setTimeout() of the socket.
    callback(null, {connection: connection as Socket, secured: true})
  }, (error) => {
    if (finished) return
    finished = true
    clearTimeout(timer)
    callback(Object.assign(new Error('Connection failed'), {code: error?.code ?? 'ECONNECTION'}))
  })
}

let transport: Transporter | null = null

function smtpTransport(): Transporter {
  if (!transport) {
    const port = Number(env('SMTP_PORT') ?? 465)
    const host = env('SMTP_HOST') ?? 'smtp.gmail.com'
    const secure = port === 465
    transport = nodemailer.createTransport({
      host,
      port,
      secure,
      ...(secure ? {getSocket: (_options: unknown, callback: SocketCallback) => openSecureSocket(host, port, callback)} : {}),
      auth: {user: env('SMTP_USER'), pass: env('SMTP_PASS')?.replace(/\s+/g, '')},
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    })
  }
  return transport
}

export async function sendMail(message: MailMessage): Promise<MailResult> {
  if (!isMailConfigured()) return {ok: false, reason: 'not-configured'}
  try {
    const info = await smtpTransport().sendMail({
      from: sender(),
      to: message.to,
      replyTo: message.replyTo,
      subject: message.subject,
      text: message.text,
      html: message.html,
    })
    const rejected = Array.isArray(info.rejected) ? info.rejected.length : 0
    const accepted = Array.isArray(info.accepted) ? info.accepted.length : 0
    if (rejected > 0 || accepted === 0) return {ok: false, reason: 'recipient-rejected'}
    return {ok: true, id: info.messageId ?? null}
  } catch (error) {
    const detail = error as {code?: string; responseCode?: number}
    return {ok: false, reason: 'smtp-' + (detail.responseCode ?? detail.code ?? 'error')}
  }
}
