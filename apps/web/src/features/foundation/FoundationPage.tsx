type Props = {
  brandName: string
  hasSecondary: boolean
  appearance: string
  onAppearanceChange: (value: string) => void
}

export function FoundationPage({
  brandName,
  hasSecondary,
  appearance,
  onAppearanceChange,
}: Props) {
  return (
    <main>
      <p className="product-name">{brandName}</p>
      <h1>Base de desenvolvimento</h1>
      <p>Demonstração técnica de identidade e aparência.</p>
      <label>
        Aparência{' '}
        <select
          value={appearance}
          onChange={(event) => onAppearanceChange(event.target.value)}
        >
          <option value="system">Sistema</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <section aria-label="Controles de demonstração">
        <h2>Superfície neutra</h2>
        <p className="secondary-text">
          {hasSecondary
            ? 'Cor secundária configurada.'
            : 'Sem cor secundária: ações complementares usam a principal.'}
        </p>
        <label>
          Texto de demonstração <input placeholder="Digite para testar" />
        </label>
        <p>
          <label>
            <input type="checkbox" /> Controle nativo
          </label>
        </p>
        <div className="actions">
          <button type="button">Ação principal</button>
          <button type="button" className="secondary-action">
            Ação complementar
          </button>
          <button type="button" disabled>
            Indisponível
          </button>
        </div>
      </section>
    </main>
  )
}
