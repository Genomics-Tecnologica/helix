import { useState, type CSSProperties } from 'react'
import { AdminAccess } from '../features/admin-access/AdminAccess'
import { supabase } from './supabase'
import { FoundationPage } from '../features/foundation/FoundationPage'
import { actionColors, demoBrand, type Brand } from './theme/brand'

export function App({
  brand = demoBrand,
  demo = false,
}: {
  brand?: Brand
  demo?: boolean
}) {
  const [appearance, setAppearance] = useState('system')
  const variables: Record<string, string> = {}
  for (const mode of ['light', 'dark']) {
    for (const [role, color] of Object.entries({
      primary: brand.primary,
      secondary: brand.secondary ?? brand.primary,
    })) {
      const pair = actionColors(color)
      variables[`--${role}-${mode}`] = pair.action
      variables[`--on-${role}-${mode}`] = pair.onAction
    }
  }
  return (
    <div
      className="theme"
      data-appearance={appearance}
      style={variables as CSSProperties}
    >
      {demo || location.pathname === '/theme-demo' ? (
        <FoundationPage
          brandName={brand.displayName}
          hasSecondary={brand.secondary !== undefined}
          appearance={appearance}
          onAppearanceChange={setAppearance}
        />
      ) : (
        <main className="admin-shell">
          <header>
            <p className="product-name">{brand.displayName}</p>
            <label>
              Aparência{' '}
              <select
                value={appearance}
                onChange={(e) => setAppearance(e.target.value)}
              >
                <option value="system">Sistema</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
          </header>
          <AdminAccess client={supabase} />
        </main>
      )}
    </div>
  )
}
