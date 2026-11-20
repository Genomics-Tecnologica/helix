import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, beforeAll, expect, test, vi } from 'vitest'
import { ServicesExperiment } from '../src/experiments/services/ServicesExperiment'

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
})
afterEach(() => {
  cleanup()
  history.replaceState(null, '', '/')
  vi.restoreAllMocks()
})

for (const v of [1, 2, 3])
  test(`alternativa ${v}: edita catálogo/oferta por unidade, altera situação e cria serviço`, () => {
    history.replaceState(null, '', `/prototypes/services?v=${v}`)
    render(<ServicesExperiment />)
    fireEvent.click(
      screen.getByRole('button', { name: 'Editar Corte de cabelo' }),
    )
    let form = within(screen.getByRole('form', { name: 'Catálogo e oferta' }))
    fireEvent.change(form.getByLabelText('Nome do serviço'), {
      target: { value: 'Corte atualizado' },
    })
    fireEvent.change(form.getByLabelText('Preço em centavos (BRL)'), {
      target: { value: '8000' },
    })
    fireEvent.change(form.getByLabelText('Duração em minutos'), {
      target: { value: '50' },
    })
    fireEvent.click(form.getByRole('button', { name: 'Salvar no protótipo' }))
    expect(screen.getByText(/80,00/)).toBeDefined()
    fireEvent.change(screen.getByLabelText('Unidade de atendimento'), {
      target: { value: 'jardins' },
    })
    expect(screen.getByText(/75,00/)).toBeDefined()
    fireEvent.click(
      screen.getByRole('button', { name: 'Desativar Corte atualizado' }),
    )
    expect(
      screen.getByRole('button', { name: 'Reativar Corte atualizado' }),
    ).toBeDefined()
    fireEvent.click(
      screen.getByRole('button', { name: 'Reativar Corte atualizado' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Novo serviço' }))
    form = within(screen.getByRole('form', { name: 'Catálogo e oferta' }))
    fireEvent.change(form.getByLabelText('Nome do serviço'), {
      target: { value: 'Serviço criado' },
    })
    fireEvent.click(form.getByRole('button', { name: 'Salvar no protótipo' }))
    expect(screen.getAllByText('Serviço criado').length).toBeGreaterThan(0)
  })

test('troca de alternativa mantém URL, atalhos respeitam campos e restauram a mesma fixture', () => {
  history.replaceState(null, '', '/prototypes/services?v=1')
  render(<ServicesExperiment />)
  fireEvent.click(
    screen.getByRole('button', { name: 'B · Editorial minimalista' }),
  )
  expect(location.search).toContain('v=2')
  fireEvent.keyDown(document.body, { key: '3' })
  expect(location.search).toContain('v=3')
  fireEvent.keyDown(screen.getByLabelText('Unidade de atendimento'), {
    key: '1',
  })
  expect(location.search).toContain('v=3')
  expect(screen.getByText('4 serviços no catálogo')).toBeDefined()
})

test('vazio, carregamento e erro têm caminhos de retorno sem chamadas de rede', () => {
  const fetch = vi.spyOn(globalThis, 'fetch')
  render(<ServicesExperiment />)
  const scenarios = screen.getByLabelText('Dados de demonstração')
  fireEvent.change(scenarios, { target: { value: 'empty' } })
  expect(screen.getByText('Seu catálogo começa aqui')).toBeDefined()
  fireEvent.change(scenarios, { target: { value: 'loading' } })
  expect(screen.getByText('Carregando serviços…')).toBeDefined()
  fireEvent.click(
    screen.getByRole('button', { name: 'Concluir carregamento simulado' }),
  )
  fireEvent.change(scenarios, { target: { value: 'error' } })
  expect(screen.getByRole('alert')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
  expect(screen.queryByRole('alert')).toBeNull()
  expect(fetch).not.toHaveBeenCalled()
})

test('1.000 serviços são apresentados progressivamente e reiniciam ao trocar cenário', () => {
  history.replaceState(null, '', '/prototypes/services?v=1&data=many')
  render(<ServicesExperiment />)
  expect(screen.getByText('1000 serviços no catálogo')).toBeDefined()
  fireEvent.click(
    screen.getByRole('button', { name: 'Mostrar mais serviços (20 de 1000)' }),
  )
  expect(
    screen.getByRole('button', { name: 'Mostrar mais serviços (40 de 1000)' }),
  ).toBeDefined()
  fireEvent.change(screen.getByLabelText('Dados de demonstração'), {
    target: { value: 'one' },
  })
  expect(screen.getByText('1 serviço no catálogo')).toBeDefined()
})
