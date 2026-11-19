export type Brand = {
  id: string
  displayName: string
  primary: `#${string}`
  secondary?: `#${string}`
}

// Valores técnicos provisórios. A ausência de secondary é intencional.
export const demoBrand: Brand = {
  id: 'helix-demo',
  displayName: 'Helix',
  primary: '#3455db',
}

export function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return NaN
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

export function contrast(a: string, b: string): number {
  const x = luminance(a)
  const y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

export function actionColors(color: string, surface: string, fallback: string) {
  // 3:1 delimita controles; texto sobre ação exige 4.5:1.
  const action = contrast(color, surface) >= 3 ? color : fallback
  const onAction = contrast(action, '#ffffff') >= 4.5 ? '#ffffff' : '#000000'
  return { action, onAction }
}
