import { execFileSync } from 'node:child_process'

export function loadKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim()
  if (process.platform !== 'win32') return ''
  try {
    return execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      "$ErrorActionPreference='Stop'; $s=Get-Content -LiteralPath (Join-Path $env:LOCALAPPDATA 'Nexus-IA/gemini.key') | ConvertTo-SecureString; [System.Net.NetworkCredential]::new('', $s).Password"
    ], { encoding: 'utf8', stdio: ['ignore','pipe','ignore'] }).trim()
  } catch { return '' }
}

const base = 'https://generativelanguage.googleapis.com/v1beta/models/'
const part = (role, text) => ({ role, parts: [{ text }] })

export function connectGemini(socket, key, request = fetch) {
  const history = []
  let active
  let model = process.env.NEXUS_GEMINI_MODEL || 'gemini-3.1-flash-lite'
  const send = data => socket.send(JSON.stringify(data))
  send({ type: 'ready', servers: [] })
  socket.on('close', () => active?.abort())
  socket.on('message', async raw => {
    let msg
    try { msg = JSON.parse(String(raw)) } catch { return }
    if (msg?.type === 'interrupt') return active?.abort()
    if (msg?.type !== 'ask' || typeof msg.text !== 'string') return
    active?.abort()
    const turn = active = new AbortController()
    const reply = data => {
      if (!turn.signal.aborted && socket.readyState === 1) send({ ask: msg.id, ...data })
    }
    const fail = message => reply({ type: 'error', message })
    if (!key) return fail('Configure a chave do Gemini pelo Iniciar.cmd e reinicie o Nexus.')
    const user = part('user', msg.text)
    const options = {
      method: 'POST', redirect: 'error',
      signal: AbortSignal.any([turn.signal, AbortSignal.timeout(45000)]),
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'Você é o Nexus, assistente de voz. Responda em português brasileiro, de forma breve e natural, sem Markdown. Você só conversa, sem acesso a dispositivos, ferramentas, internet ou arquivos.' }] },
        contents: [...history, user],
      }),
    }
    try {
      const ask = () => request(base + encodeURIComponent(model) + ':generateContent', options)
      let res = await ask()
      if (res.status === 404 && !process.env.NEXUS_GEMINI_MODEL) {
        model = 'gemini-2.5-flash-lite'
        res = await ask()
      }
      if (!res.ok) {
        if (res.status === 429) return fail('Limite do Gemini atingido. Confira a cota no Google AI Studio.')
        if ([400,401,403].includes(res.status)) return fail('Confira a chave e o acesso à API Gemini no Google AI Studio. Para trocar a chave, execute Iniciar.cmd trocar.')
        return fail('Gemini indisponível. Código ' + res.status + '. Tente novamente mais tarde.')
      }
      const data = await res.json()
      if (turn.signal.aborted) return
      const text = data.candidates?.[0]?.content?.parts?.filter(p => !p.thought).map(p => p.text).join('').trim()
      if (!text) return fail('Não recebi uma resposta. Reformule a pergunta.')
      history.push(user, part('model', text))
      if (history.length > 12) history.splice(0, 2)
      reply({ type: 'text', delta: text })
      reply({ type: 'done', text })
    } catch {
      fail('Não consegui acessar o Gemini. Confira a conexão e tente novamente.')
    }
  })
}
