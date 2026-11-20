import { useEffect, useRef, type FormEvent } from 'react'
import type { Service, Unit } from './data'

type Props = {
  service: Service
  unit: Unit
  onSave: (service: Service) => void
  onCancel: () => void
  dialog: boolean
}
export function Editor({ service, unit, onSave, onCancel, dialog }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (dialog) ref.current?.showModal()
    else title.current?.focus()
  }, [dialog])
  const offer = service.offers[unit.id]
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const f = new FormData(event.currentTarget)
    const offers = { ...service.offers }
    if (f.has('offered'))
      offers[unit.id] = {
        priceCents: Number(f.get('price')),
        minutes: Number(f.get('minutes')),
        active: f.has('offerActive'),
      }
    else delete offers[unit.id]
    onSave({
      ...service,
      name: String(f.get('name')).trim(),
      description: String(f.get('description')).trim(),
      active: f.has('active'),
      offers,
    })
  }
  const content = (
    <>
      <p className="sx-kicker">Catálogo da empresa · protótipo</p>
      <h2 ref={title} tabIndex={-1} id="editor-title">
        {service.id === 'new' ? 'Novo serviço' : 'Editar serviço'}
      </h2>
      <form aria-label="Catálogo e oferta" onSubmit={save}>
        <label>
          Nome do serviço
          <input
            name="name"
            required
            pattern=".*\S.*"
            defaultValue={service.name}
          />
        </label>
        <label>
          Descrição <span className="sx-muted">(opcional)</span>
          <textarea
            name="description"
            rows={3}
            defaultValue={service.description}
          />
        </label>
        <label className="sx-check">
          <input
            type="checkbox"
            name="active"
            defaultChecked={service.active}
          />
          Ativo no catálogo da empresa
        </label>
        <fieldset>
          <legend>Condições · {unit.name}</legend>
          <p className="sx-muted">
            Preço e duração mudam apenas nesta unidade.
          </p>
          <label className="sx-check">
            <input type="checkbox" name="offered" defaultChecked={!!offer} />
            Oferecer nesta unidade
          </label>
          <div className="sx-fields">
            <label>
              Preço em centavos (BRL)
              <input
                type="number"
                name="price"
                min={0}
                max={2147483647}
                step={1}
                required
                defaultValue={offer?.priceCents ?? 0}
              />
            </label>
            <label>
              Duração em minutos
              <input
                type="number"
                name="minutes"
                min={1}
                max={2147483647}
                step={1}
                required
                defaultValue={offer?.minutes ?? 30}
              />
            </label>
          </div>
          <label className="sx-check">
            <input
              type="checkbox"
              name="offerActive"
              defaultChecked={offer?.active ?? true}
            />
            Oferta ativa nesta unidade
          </label>
        </fieldset>
        <div className="sx-actions">
          <button>Salvar no protótipo</button>
          <button className="sx-neutral" type="button" onClick={onCancel}>
            Cancelar e voltar
          </button>
        </div>
      </form>
    </>
  )
  return dialog ? (
    <dialog
      ref={ref}
      className="sx-editor"
      aria-labelledby="editor-title"
      onCancel={onCancel}
    >
      {content}
    </dialog>
  ) : (
    <section className="sx-editor" aria-labelledby="editor-title">
      {content}
    </section>
  )
}
