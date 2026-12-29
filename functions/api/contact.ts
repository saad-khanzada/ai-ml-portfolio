import {handleContact} from '../../lib/contact/handleContact'

// Cloudflare Pages Function for POST /api/contact. Everything else on the site
// is a static file. SMTP_USER and SMTP_PASS are secrets of the Pages project.
export const onRequestPost = ({request}: {request: Request}) => handleContact(request)

export const onRequest = () =>
  Response.json({ok: false, error: 'invalid-request'}, {
    status: 405,
    headers: {Allow: 'POST', 'Cache-Control': 'no-store'},
  })
