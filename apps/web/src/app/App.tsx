import { useState, type CSSProperties } from 'react'
import { FoundationPage } from '../features/foundation/FoundationPage'
import { actionColors, demoBrand, type Brand } from './theme/brand'

export function App({ brand = demoBrand }: { brand?: Brand }) {
  const [appearance, setAppearance] = useState('system')
  const variables: Record<string, string> = {}
  for (const [mode, surface, fallback] of [
    ['light', '#ffffff', '#202124'],
    ['dark', '#18191b', '#f4f4f5'],
  ]) {
    for (const [role, color] of Object.entries({
      primary: brand.primary,
      secondary: brand.secondary ?? brand.primary,
    })) {
      const pair = actionColors(color, surface, fallback)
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
      <FoundationPage
        brandName={brand.displayName}
        hasSecondary={brand.secondary !== undefined}
        appearance={appearance}
        onAppearanceChange={setAppearance}
      />
    </div>
  )
}
