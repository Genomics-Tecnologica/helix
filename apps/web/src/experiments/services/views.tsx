import { useState } from 'react'
import { money, situation, type Service, type Unit } from './data'

type Props = {
  services: Service[]
  unit: Unit
  units: Unit[]
  selectUnit: (id: string) => void
  edit: (s: Service) => void
  toggle: (s: Service) => void
  editor: React.ReactNode
}
function Conditions({ service, unit }: { service: Service; unit: Unit }) {
  const offer = service.offers[unit.id]
  return (
    <div className="sx-conditions">
      <strong>{offer ? money(offer.priceCents) : 'Sem oferta'}</strong>
      <span>
        {offer
          ? `${offer.minutes.toLocaleString('pt-BR')} min`
          : 'Preço e duração não definidos'}
      </span>
      <span className="sx-status">{situation(service, unit.id)}</span>
    </div>
  )
}
function Actions({
  service,
  edit,
  toggle,
}: Pick<Props, 'edit' | 'toggle'> & { service: Service }) {
  return (
    <div className="sx-actions">
      <button
        className="sx-neutral"
        onClick={() => edit(service)}
        aria-label={`Editar ${service.name}`}
      >
        Editar
      </button>
      <button
        className="sx-text"
        onClick={() => toggle(service)}
        aria-label={`${service.active ? 'Desativar' : 'Reativar'} ${service.name}`}
      >
        {service.active ? 'Desativar' : 'Reativar'}
      </button>
    </div>
  )
}
export function Compact(props: Props) {
  return (
    <div className="sx-compact">
      <div className="sx-table-heading" aria-hidden="true">
        <span>Serviço / catálogo</span>
        <span>Condições na unidade</span>
        <span>Ações</span>
      </div>
      <ul className="sx-rows">
        {props.services.map((s) => (
          <li key={s.id}>
            <div>
              <h2 dir="auto">{s.name}</h2>
              {s.description.length > 180 ? (
                <details>
                  <summary>Descrição completa</summary>
                  <p>{s.description}</p>
                </details>
              ) : (
                <p className="sx-muted">{s.description || 'Sem descrição'}</p>
              )}
            </div>
            <Conditions service={s} unit={props.unit} />
            <Actions service={s} {...props} />
          </li>
        ))}
      </ul>
      {props.editor}
    </div>
  )
}
export function Editorial(props: Props) {
  return (
    <div className="sx-editorial">
      {props.editor}
      <div className="sx-editorial-intro">
        <p className="sx-kicker">O cuidado começa pelo serviço</p>
        <h2>
          Seu catálogo,
          <br />
          com espaço para cada detalhe.
        </h2>
        <p className="sx-muted">
          Os serviços são da empresa. As condições de atendimento são de{' '}
          {props.unit.name}.
        </p>
      </div>
      {props.services.map((s, i) => (
        <article key={s.id} className="sx-editorial-row">
          <span className="sx-index" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <div>
            <h2 dir="auto">{s.name}</h2>
            <details>
              <summary>Sobre este serviço</summary>
              <p>{s.description || 'Sem descrição'}</p>
            </details>
            <Actions service={s} {...props} />
          </div>
          <Conditions service={s} unit={props.unit} />
        </article>
      ))}
    </div>
  )
}
export function Contextual(props: Props) {
  const [selected, setSelected] = useState(props.services[0]?.id)
  const service =
    props.services.find((s) => s.id === selected) ?? props.services[0]
  return (
    <div className="sx-context">
      <nav aria-label="Unidades" className="sx-unit-rail">
        <p className="sx-kicker">Unidades</p>
        {props.units.map((u) => (
          <button
            className="sx-neutral"
            aria-current={u.id === props.unit.id ? 'true' : undefined}
            key={u.id}
            onClick={() => props.selectUnit(u.id)}
          >
            {u.name}
          </button>
        ))}
      </nav>
      <div>
        <p className="sx-kicker">Catálogo compartilhado</p>
        <label className="sx-mobile-service">
          Serviço do catálogo
          <select
            value={service?.id ?? ''}
            onChange={(e) => setSelected(e.target.value)}
          >
            {props.services.map((s) => (
              <option value={s.id} key={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <ul className="sx-service-nav">
          {props.services.map((s) => (
            <li key={s.id}>
              <button
                className="sx-neutral"
                aria-current={service?.id === s.id ? 'true' : undefined}
                onClick={() => setSelected(s.id)}
              >
                <span dir="auto">{s.name}</span>
                <small>{situation(s, props.unit.id)}</small>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <aside className="sx-context-detail" aria-label="Detalhe contextual">
        {props.editor ||
          (service && (
            <>
              <p className="sx-kicker">Atendimento · {props.unit.name}</p>
              <h2 dir="auto">{service.name}</h2>
              <p>{service.description || 'Sem descrição'}</p>
              <Conditions service={service} unit={props.unit} />
              <Actions service={service} {...props} />
            </>
          ))}
      </aside>
    </div>
  )
}
