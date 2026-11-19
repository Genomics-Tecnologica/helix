import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from '../src/app/App'
import { actionColors, contrast } from '../src/app/theme/brand'

afterEach(cleanup)

test('começa no sistema e permite seleção explícita e retorno', () => {
  const { container } = render(<App demo />)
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
      demo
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

test('preserva cores exatas em ambos os modos, inclusive de baixo contraste', () => {
  for (const primary of [
    '#ffffff',
    '#000000',
    '#ffff00',
    '#3455db',
    '#777777',
  ]) {
    const { container, unmount } = render(
      <App
        demo
        brand={{
          id: 'test',
          displayName: 'Teste',
          primary: primary as `#${string}`,
          secondary: '#FFFF00',
        }}
      />,
    )
    const root = container.firstElementChild as HTMLElement
    for (const mode of ['light', 'dark']) {
      fireEvent.change(screen.getByRole('combobox'), {
        target: { value: mode },
      })
      expect(root.style.getPropertyValue(`--primary-${mode}`)).toBe(primary)
      expect(root.style.getPropertyValue(`--secondary-${mode}`)).toBe('#FFFF00')
    }
    const { action, onAction } = actionColors(primary)
    expect(action).toBe(primary)
    expect(contrast(action, onAction)).toBeGreaterThanOrEqual(4.5)
    unmount()
  }
})

test('secundária ausente preserva principal nos dois modos', () => {
  const { container } = render(<App demo />)
  const root = container.firstElementChild as HTMLElement
  for (const mode of ['light', 'dark']) {
    expect(root.style.getPropertyValue(`--primary-${mode}`)).toBe('#3455db')
    expect(root.style.getPropertyValue(`--secondary-${mode}`)).toBe('#3455db')
  }
})
