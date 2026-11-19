import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from '../src/app/App'
import { actionColors, contrast } from '../src/app/theme/brand'

afterEach(cleanup)

test('começa no sistema e permite seleção explícita e retorno', () => {
  const { container } = render(<App />)
  const root = container.firstElementChild!
  expect(root.getAttribute('data-appearance')).toBe('system')
  for (const value of ['dark', 'light', 'system']) {
    fireEvent.change(screen.getByRole('combobox'), { target: { value } })
    expect(root.getAttribute('data-appearance')).toBe(value)
  }
  expect(screen.getByText(/Sem cor secundária/)).toBeDefined()
})

test('aplica marca e secundária independentes', () => {
  const { container } = render(
    <App
      brand={{
        id: 'test',
        displayName: 'Outra marca',
        primary: '#800080',
        secondary: '#006060',
      }}
    />,
  )
  expect(screen.getByText('Outra marca')).toBeDefined()
  const root = container.firstElementChild as HTMLElement
  expect(root.style.getPropertyValue('--primary-light')).toBe('#800080')
  expect(root.style.getPropertyValue('--secondary-light')).toBe('#006060')
})

test('mantém contraste e usa alternativa para cores inadequadas', () => {
  for (const surface of ['#ffffff', '#18191b']) {
    for (const color of [
      '#ffffff',
      '#000000',
      '#ffff00',
      '#3455db',
      '#777777',
      '#xyz',
    ]) {
      const fallback = surface === '#ffffff' ? '#202124' : '#f4f4f5'
      const { action, onAction } = actionColors(color, surface, fallback)
      expect(contrast(action, surface)).toBeGreaterThanOrEqual(3)
      expect(contrast(action, onAction)).toBeGreaterThanOrEqual(4.5)
    }
  }
})
