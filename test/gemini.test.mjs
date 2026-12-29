import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { connectGemini } from '../bridge/gemini.mjs'

function session(fetch, key = 'fake-secret') {
  const socket = new EventEmitter()
  const frames = []
  socket.readyState = 1
  socket.send = raw => frames.push(JSON.parse(raw))
  connectGemini(socket, key, fetch)
  return { frames, ask: (id, type = 'ask') => socket.listeners('message')[0](JSON.stringify({ type, id, text: 'Olá' })) }
}

test('Gemini sends Portuguese instructions, preserves context and keeps key private', async () => {
  const requests = []
  const { frames, ask } = session(async (url, options) => {
    requests.push(JSON.parse(options.body))
    assert.equal(options.headers['x-goog-api-key'], 'fake-secret')
    return Response.json({ candidates: [{ content: { parts: [{ text: 'Oi!' }] } }] })
  })
  await ask('1')
  await ask('2')
  assert.match(requests[0].systemInstruction.parts[0].text, /português brasileiro/)
  assert.deepEqual(requests[1].contents.map(p => p.role), ['user','model','user'])
  assert.deepEqual(frames.at(-1), { type: 'done', ask: '2', text: 'Oi!' })
  assert.ok(!JSON.stringify(frames).includes('fake-secret'))
})

test('Gemini handles absent key and quota', async () => {
  const missing = session(null, '')
  await missing.ask('1')
  assert.match(missing.frames.at(-1).message, /chave/)
  const limited = session(async () => new Response(null, { status: 429 }))
  await limited.ask('2')
  assert.match(limited.frames.at(-1).message, /cota/)
})

test('interrupt discards late Gemini responses', async () => {
  const { frames, ask } = session(async () => Response.json({ candidates: [{ content: { parts: [{ text: 'Oi' }] } }] }))
  const pending = ask('1')
  await ask('1','interrupt')
  await pending
  assert.deepEqual(frames.map(f => f.type), ['ready'])
})

test('Google Search is enabled and HTTPS sources stay out of speech', async () => {
  let body
  const { frames, ask } = session(async (_, options) => {
    body = JSON.parse(options.body)
    const web = { uri: 'https://example.org/news', title: 'Notícias' }
    return Response.json({ candidates: [{
      content: { parts: [{ text: 'Resposta.' }] },
      groundingMetadata: {
        groundingChunks: [{ web }, { web }, { web: { uri: 'javascript:void(0)' } }],
        searchEntryPoint: { renderedContent: '<div>Pesquisa</div>' },
      },
    }] })
  })
  await ask('busca')
  assert.deepEqual(body.tools, [{ google_search: {} }])
  assert.deepEqual(frames[1].sources.links, [{ url: 'https://example.org/news', title: 'Notícias' }])
  assert.equal(frames[1].sources.suggestions, '<div>Pesquisa</div>')
  assert.equal(frames[2].delta, 'Resposta.')
})
