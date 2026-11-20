import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { demoBrand, actionColors } from '../../app/theme/brand'
import { fixture, unitFixture, type Service } from './data'
import { Editor } from './Editor'
import { Compact, Editorial, Contextual } from './views'
import './experiment.css'

const directions = [
  'A · Operacional compacta',
  'B · Editorial minimalista',
  'C · Contextual por unidade',
]
export function ServicesExperiment() {
  const [query, setQuery] = useState(() => new URLSearchParams(location.search))
  const requested = Number(query.get('v'))
  const variant = [1, 2, 3].includes(requested) ? requested : 1
  const scenario = query.get('data') || 'demo'
  const [theme, setTheme] = useState(query.get('theme') || 'system')
  function update(key: string, value: string) {
    const next = new URLSearchParams(location.search)
    next.set(key, value)
    history.pushState(null, '', `${location.pathname}?${next}`)
    setQuery(next)
  }
  useEffect(() => {
    const pop = () => {
      const next = new URLSearchParams(location.search)
      setQuery(next)
      setTheme(next.get('theme') || 'system')
    }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            /INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)))
      )
        return
      const number = Number(e.key)
      if (number >= 1 && number <= 3) {
        e.preventDefault()
        update('v', String(number))
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  })
  const primary = actionColors(demoBrand.primary),
    secondary = actionColors(demoBrand.secondary ?? demoBrand.primary)
  const style = {
    '--primary-light': primary.action,
    '--primary-dark': primary.action,
    '--on-primary-light': primary.onAction,
    '--on-primary-dark': primary.onAction,
    '--secondary-light': secondary.action,
    '--secondary-dark': secondary.action,
    '--on-secondary-light': secondary.onAction,
    '--on-secondary-dark': secondary.onAction,
  } as CSSProperties
  return (
    <div className="theme sx" data-appearance={theme} style={style}>
      <div className="sx-lab">
        <strong>Helix / exploração</strong>
        <span>Protótipo local · sem conexão com o banco</span>
        <label>
          Aparência
          <select
            value={theme}
            onChange={(e) => {
              setTheme(e.target.value)
              update('theme', e.target.value)
            }}
          >
            <option value="system">Sistema</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </div>
      <nav className="sx-picker" aria-label="Alternativas">
        {directions.map((name, i) => (
          <button
            className="sx-neutral"
            key={name}
            aria-label={name}
            aria-current={variant === i + 1 ? 'page' : undefined}
            onClick={() => update('v', String(i + 1))}
          >
            <span className="sx-picker-long">{name}</span>
            <span className="sx-picker-short" aria-hidden="true">
              {['A', 'B', 'C'][i]}
            </span>
          </button>
        ))}
      </nav>
      <div className="sx-lab sx-scenarios">
        <label>
          Dados de demonstração
          <select
            value={scenario}
            onChange={(e) => update('data', e.target.value)}
          >
            <option value="demo">Barbearia · padrão</option>
            <option value="worst">Break UI · casos extremos</option>
            <option value="empty">Vazio</option>
            <option value="one">Um serviço</option>
            <option value="many">1.000 serviços / várias unidades</option>
            <option value="loading">Carregamento</option>
            <option value="error">Erro</option>
          </select>
        </label>
        <p>
          Alternativa ativa: <strong>{directions[variant - 1]}</strong> ·
          atalhos 1, 2, 3 fora dos controles.
        </p>
      </div>
      <Workspace
        key={`${variant}-${scenario}`}
        variant={variant}
        scenario={scenario}
      />
    </div>
  )
}
function Workspace({
  variant,
  scenario,
}: {
  variant: number
  scenario: string
}) {
  const units = unitFixture(scenario)
  const [services, setServices] = useState(() => fixture(scenario))
  const [unitId, setUnitId] = useState(units[0].id)
  const unit = units.find((u) => u.id === unitId)!
  const [editing, setEditing] = useState<Service | null>(null)
  const [notice, setNotice] = useState('')
  const [state, setState] = useState(
    scenario === 'loading' || scenario === 'error' ? scenario : 'ready',
  )
  const [limit, setLimit] = useState(20)
  const title = useRef<HTMLHeadingElement>(null)
  function close() {
    setEditing(null)
    requestAnimationFrame(() => title.current?.focus())
  }
  function toggle(s: Service) {
    setServices((current) =>
      current.map((item) =>
        item.id === s.id ? { ...item, active: !item.active } : item,
      ),
    )
    setNotice(
      `${s.name}: ${s.active ? 'desativado' : 'reativado'} no catálogo local.`,
    )
  }
  const editor = editing && (
    <Editor
      key={`${editing.id}-${unit.id}`}
      dialog={variant === 1}
      service={editing}
      unit={unit}
      onCancel={close}
      onSave={(s) => {
        setServices((current) =>
          editing.id === 'new'
            ? [...current, { ...s, id: crypto.randomUUID() }]
            : current.map((item) => (item.id === s.id ? s : item)),
        )
        setNotice('Alteração aplicada apenas ao protótipo.')
        close()
      }}
    />
  )
  const props = {
    services: services.slice(0, limit),
    unit,
    units,
    selectUnit: (id: string) => {
      setUnitId(id)
      close()
    },
    edit: setEditing,
    toggle,
    editor,
  }
  return (
    <main className={`sx-workspace sx-variant-${variant}`}>
      <header className="sx-heading">
        <div>
          <p className="sx-kicker">Barbearia Aurora · gestão / serviços</p>
          <h1 ref={title} tabIndex={-1}>
            Serviços
          </h1>
          <p className="sx-muted">
            Catálogo da empresa. Condições por unidade.
          </p>
        </div>
        <button
          disabled={state !== 'ready'}
          onClick={() =>
            setEditing({
              id: 'new',
              name: '',
              description: '',
              active: true,
              offers: {
                [unit.id]: { priceCents: 0, minutes: 30, active: true },
              },
            })
          }
        >
          Novo serviço
        </button>
      </header>
      <div className="sx-toolbar">
        <label>
          Unidade de atendimento
          <select
            value={unit.id}
            onChange={(e) => {
              setUnitId(e.target.value)
              close()
            }}
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
        <span>
          {services.length}{' '}
          {services.length === 1
            ? 'serviço no catálogo'
            : 'serviços no catálogo'}
        </span>
      </div>
      <p className="sx-notice" role="status">
        {notice ||
          'Alterações temporárias; recarregar restaura os dados de demonstração.'}
      </p>
      {state === 'loading' ? (
        <section aria-busy="true">
          <h2>Carregando serviços…</h2>
          <p>Estado simulado para avaliação.</p>
          <button className="sx-neutral" onClick={() => setState('ready')}>
            Concluir carregamento simulado
          </button>
        </section>
      ) : state === 'error' ? (
        <section role="alert">
          <h2>Não foi possível carregar o catálogo</h2>
          <p>Nenhuma alteração foi perdida. Esta falha é simulada.</p>
          <button onClick={() => setState('ready')}>Tentar novamente</button>
        </section>
      ) : (
        <>
          {!services.length && (
            <section>
              <h2>Seu catálogo começa aqui</h2>
              <p>
                Cadastre o primeiro serviço e defina as condições da unidade.
              </p>
            </section>
          )}
          {variant === 1 ? (
            <Compact {...props} />
          ) : variant === 2 ? (
            <Editorial {...props} />
          ) : (
            <Contextual {...props} />
          )}
          {services.length > limit && (
            <button
              className="sx-neutral sx-more"
              onClick={() => setLimit((n) => n + 20)}
            >
              Mostrar mais serviços ({Math.min(limit, services.length)} de{' '}
              {services.length})
            </button>
          )}
        </>
      )}
    </main>
  )
}
