import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { connectGemini } from '../bridge/gemini.mjs'

function session(fetch, key = 'fake-secret', alternatives) {
  const socket = new EventEmitter()
  const frames = []
  socket.readyState = 1
  socket.send = raw => frames.push(JSON.parse(raw))
  connectGemini(socket, key, fetch, alternatives)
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
  assert.match(missing.frames.at(-1).message, /Configure/)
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
  assert.deepEqual(frames.find(f => f.sources).sources.links, [{ url: 'https://example.org/news', title: 'Notícias' }])
  assert.equal(frames.find(f => f.sources).sources.suggestions, '<div>Pesquisa</div>')
  assert.equal(frames.find(f => f.type === 'text').delta, 'Resposta.')
})

test('429 routes to Groq, isolates credentials, preserves history and respects cooldown', async () => {
  const calls = []
  const { frames, ask } = session(async (url, opts) => {
    calls.push({ url, ...opts })
    if (url.includes('googleapis')) return new Response(null, { status: 429, headers: { 'retry-after': '90' } })
    return Response.json({ choices: [{ message: { content: 'Resposta Groq' } }] })
  }, 'google-key', { groq: 'groq-key', ollama: true })
  await ask('a')
  await ask('b')
  assert.equal(calls.length, 3)
  assert.equal(calls[0].headers.Authorization, undefined)
  assert.equal(calls[1].headers.Authorization, 'Bearer groq-key')
  assert.equal(calls[1].headers['x-goog-api-key'], undefined)
  assert.equal(JSON.parse(calls[2].body).messages[2].content, 'Resposta Groq')
  assert.equal(frames.filter(f => f.type === 'done').length, 2)
  assert.equal(frames.at(-1).text, 'Resposta Groq')
})

test('Ollama receives no credentials after two cloud failures', async () => {
  const calls = []
  const { frames, ask } = session(async (url, opts) => {
    calls.push({ url, ...opts })
    if (calls.length === 1) throw new Error('offline')
    if (calls.length === 2) return new Response(null, { status: 503 })
    return Response.json({ message: { content: 'Local' } })
  }, 'google-key', { groq: 'groq-key', ollama: true })
  await ask('a')
  assert.equal(calls[2].url, 'http://127.0.0.1:11434/api/chat')
  assert.deepEqual(calls[2].headers, { 'Content-Type': 'application/json' })
  assert.equal(frames.at(-1).text, 'Local')
})

test('Ollama works alone without a cloud key', async () => {
  const { frames, ask } = session(async url => {
    assert.ok(url.startsWith('http://127.0.0.1:11434/'))
    return Response.json({ message: { content: 'Local' } })
  }, '', { ollama: true })
  await ask('a')
  assert.equal(frames.at(-1).text, 'Local')
})

test('interrupt prevents switching to a backup', async () => {
  let count = 0
  const { frames, ask } = session(async () => {
    count++
    return new Response(null, { status: 429 })
  }, 'fake', { groq: 'backup' })
  const pending = ask('a')
  await ask('a','interrupt')
  await pending
  assert.equal(count, 1)
  assert.equal(frames.length, 1)
})
