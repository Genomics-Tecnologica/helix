import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from '../src/app/App'

afterEach(cleanup)

test('renderiza a tela inicial dentro da região principal', () => {
  render(<App demo />)

  const heading = screen.getByRole('heading', {
    level: 1,
    name: 'Base de desenvolvimento',
  })
  expect(screen.getByRole('main').contains(heading)).toBe(true)
  expect(screen.getByText('Helix')).toBeDefined()
})
