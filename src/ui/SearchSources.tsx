import type { Sources } from '../lib/anthropic'
import './sources.css'

export function SearchSources({ data, close }: { data: Sources; close: () => void }) {
  return (
    <aside className="web-sources" aria-label="Fontes da pesquisa">
      <header>Pesquisa Google<button onClick={close} aria-label="Fechar fontes">×</button></header>
      {data.links.length > 0 && <ol>
        {data.links.map(({ url, title }) => (
          <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{title} ↗</a></li>
        ))}
      </ol>}
      {data.suggestions && (
        <iframe title="Sugestões de pesquisa do Google" sandbox="allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer" srcDoc={data.suggestions} />
      )}
    </aside>
  )
}
