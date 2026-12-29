import { Rejected } from '@eventplace/core/server'

import { localOrigin } from '@/server/links'
import { commit, openDemo } from '@/server/store'

export const runtime = 'nodejs'

function responseHeaders(request: Request) {
  const origin = request.headers.get('origin') || ''
  const headers = new Headers({
    'Cache-Control': 'no-store', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,X-Eventplace-Demo', Vary: 'Origin'
  })
  if (localOrigin.test(origin)) headers.set('Access-Control-Allow-Origin', origin)
  return headers
}

function demoId(request: Request) {
  const id = request.headers.get('x-eventplace-demo')
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  if (origin && !localOrigin.test(origin)) throw new Rejected('Use the local demo.')
  if (!localOrigin.test(`http://${host}`)) throw new Rejected('Local access only.')
  if (!id) throw new Rejected('Choose a demo profile.')
  return id
}

async function perform(request: Request) {
  const id = demoId(request)
  if (request.method === 'GET') return { session: openDemo(id) }
  if (!request.headers.get('content-type')?.includes('application/json')) throw new Rejected('Use JSON.')
  const body = await request.text()
  if (body.length > 16000) throw new Rejected('That update is too long.')
  return commit(id, JSON.parse(body))
}

async function handler(request: Request) {
  const headers = responseHeaders(request)
  try {
    return Response.json(await perform(request), { headers })
  } catch (error) {
    if (error instanceof Rejected) return Response.json({ error: error.message }, { headers, status: 409 })
    if (error instanceof SyntaxError) return Response.json({ error: 'Invalid request.' }, { headers, status: 400 })
    console.error('Eventplace local store:', error)
    return Response.json({ error: 'Couldn’t reach the local store. Please retry.' }, { headers, status: 500 })
  }
}

export const GET = handler
export const POST = handler

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: responseHeaders(request) })
}
