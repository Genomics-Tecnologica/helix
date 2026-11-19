import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import type {
  AuthChangeEvent,
  Session,
  SupabaseClient,
} from '@supabase/supabase-js'
import { AdminAccess } from '../src/features/admin-access/AdminAccess'
afterEach(() => {
  cleanup()
  history.replaceState(null, '', '/')
})
const a = { id: 'a', name: 'Empresa Alfa' },
  b = { id: 'b', name: 'Empresa Beta' }
function fixture(businesses = [a], authenticated = true) {
  let session = authenticated ? { user: { id: 'owner' } } : null
  let callback: (
    event: AuthChangeEvent,
    session: Session | null,
  ) => void = () => {}
  const result = {
    data: businesses.map((business) => ({ businesses: business })),
    error: null as Error | null,
  }
  const query = Object.assign(Promise.resolve(result), { eq: vi.fn() })
  query.eq.mockReturnValue(query)
  const auth = {
    getSession: vi.fn(async () => ({ data: { session }, error: null })),
    getUser: vi.fn(async () => ({
      data: { user: { id: 'owner' } },
      error: null as Error | null,
    })),
    onAuthStateChange: vi.fn((cb: typeof callback) => {
      callback = cb
      return { data: { subscription: { unsubscribe: vi.fn() } } }
    }),
    signInWithPassword: vi.fn(async () => {
      session = { user: { id: 'owner' } }
      callback('SIGNED_IN', session as Session)
      return { error: null as Error | null }
    }),
    signOut: vi.fn(async () => {
      session = null
      callback('SIGNED_OUT', null)
      return { error: null }
    }),
    resetPasswordForEmail: vi.fn(async () => ({ error: null as Error | null })),
    updateUser: vi.fn(async () => ({ error: null })),
  }
  const from = vi.fn(() => ({ select: vi.fn(() => query) }))
  return {
    client: { auth, from } as unknown as SupabaseClient,
    auth,
    from,
    query,
    result,
    event: (event: AuthChangeEvent) =>
      callback(event, session as Session | null),
  }
}
async function login() {
  await screen.findByRole('heading', { name: 'Entre no Helix' })
  fireEvent.change(screen.getByLabelText('E-mail'), {
    target: { value: 'owner@example.invalid' },
  })
  fireEvent.change(screen.getByLabelText('Senha'), {
    target: { value: 'test-password-123' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}
test('carregamento bloqueia consultas e conteúdo até validação no servidor', async () => {
  const f = fixture()
  let finish!: (value: Awaited<ReturnType<typeof f.auth.getUser>>) => void
  f.auth.getUser.mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  )
  render(<AdminAccess client={f.client} />)
  expect(screen.getByRole('status').textContent).toBe('Validando acesso…')
  await waitFor(() => expect(f.auth.getUser).toHaveBeenCalled())
  expect(f.from).not.toHaveBeenCalled()
  await act(async () =>
    finish({ data: { user: { id: 'owner' } }, error: null }),
  )
  await screen.findByRole('heading', { name: a.name })
})
test('recupera sessão e seleciona empresa única filtrando owner', async () => {
  const f = fixture()
  render(<AdminAccess client={f.client} />)
  await screen.findByRole('heading', { name: a.name })
  expect(f.query.eq).toHaveBeenCalledWith('role', 'owner')
  expect(f.query.eq).toHaveBeenCalledWith('user_id', 'owner')
  expect(screen.queryByText('Trocar empresa')).toBeNull()
})
test('login válido abre empresa', async () => {
  const f = fixture([a], false)
  render(<AdminAccess client={f.client} />)
  await login()
  await screen.findByRole('heading', { name: a.name })
  expect(f.auth.signInWithPassword).toHaveBeenCalledWith({
    email: 'owner@example.invalid',
    password: 'test-password-123',
  })
})
test('login inválido não consulta empresas', async () => {
  const f = fixture([a], false)
  f.auth.signInWithPassword.mockResolvedValue({ error: new Error() })
  render(<AdminAccess client={f.client} />)
  await login()
  await screen.findByText(/Não foi possível entrar/)
  expect(f.from).not.toHaveBeenCalled()
})
test('carregamento de login impede envio repetido', async () => {
  const f = fixture([], false)
  let finish!: (value: { error: Error | null }) => void
  f.auth.signInWithPassword.mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  )
  render(<AdminAccess client={f.client} />)
  await login()
  expect(
    (screen.getByRole('button', { name: 'Aguarde…' }) as HTMLButtonElement)
      .disabled,
  ).toBe(true)
  await act(async () => finish({ error: new Error() }))
})
for (const label of ['sem vínculo', 'apenas member'])
  test(`${label} não entra no painel`, async () => {
    const f = fixture([])
    render(<AdminAccess client={f.client} />)
    await screen.findByRole('heading', { name: 'Sem acesso administrativo' })
    expect(f.query.eq).toHaveBeenCalledWith('role', 'owner')
    expect(screen.queryByText(/H04.3/)).toBeNull()
    expect(screen.getByRole('button', { name: 'Sair' })).toBeDefined()
  })
test('seleciona e troca empresa limpando contexto', async () => {
  const f = fixture([a, b])
  render(<AdminAccess client={f.client} />)
  await screen.findByRole('heading', { name: 'Escolha uma empresa' })
  fireEvent.click(screen.getByRole('button', { name: a.name }))
  expect(screen.getByRole('heading', { name: a.name })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Trocar empresa' }))
  expect(screen.queryByRole('heading', { name: a.name })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: b.name }))
  expect(screen.getByRole('heading', { name: b.name })).toBeDefined()
})
test('falha na consulta bloqueia contexto', async () => {
  const f = fixture()
  f.result.error = new Error()
  render(<AdminAccess client={f.client} />)
  await screen.findByRole('alert')
  expect(screen.queryByText(a.name)).toBeNull()
})
test('logout remove dados e chama SDK', async () => {
  const f = fixture()
  render(<AdminAccess client={f.client} />)
  await screen.findByRole('heading', { name: a.name })
  fireEvent.click(screen.getByRole('button', { name: 'Sair' }))
  await screen.findByRole('heading', { name: 'Entre no Helix' })
  expect(screen.queryByText(a.name)).toBeNull()
  expect(f.auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
})
test('evento de sessão encerrada remove acesso', async () => {
  const f = fixture()
  render(<AdminAccess client={f.client} />)
  await screen.findByRole('heading', { name: a.name })
  act(() => f.event('SIGNED_OUT'))
  expect(screen.queryByText(a.name)).toBeNull()
})
test('sessão inválida no servidor não consulta vínculos', async () => {
  const f = fixture()
  f.auth.getUser.mockResolvedValue({
    data: { user: { id: 'owner' } },
    error: new Error(),
  })
  render(<AdminAccess client={f.client} />)
  await screen.findByText(/Sua sessão não pôde ser validada/)
  expect(f.from).not.toHaveBeenCalled()
})
test('resposta antiga não restaura contexto após logout', async () => {
  const f = fixture()
  let finish!: (value: Awaited<ReturnType<typeof f.auth.getUser>>) => void
  f.auth.getUser.mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  )
  render(<AdminAccess client={f.client} />)
  await waitFor(() => expect(f.auth.getUser).toHaveBeenCalled())
  act(() => f.event('SIGNED_OUT'))
  await act(async () =>
    finish({ data: { user: { id: 'owner' } }, error: null }),
  )
  expect(f.from).not.toHaveBeenCalled()
  expect(screen.queryByText(a.name)).toBeNull()
})
test('recuperação usa mensagem genérica e URL explícita', async () => {
  const f = fixture([], false)
  render(<AdminAccess client={f.client} />)
  fireEvent.click(
    await screen.findByRole('button', { name: 'Esqueci minha senha' }),
  )
  fireEvent.change(screen.getByLabelText('E-mail'), {
    target: { value: 'test@example.invalid' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar instruções' }))
  await screen.findByText(/Se houver uma conta elegível/)
  expect(f.auth.resetPasswordForEmail).toHaveBeenCalledWith(
    'test@example.invalid',
    { redirectTo: 'http://127.0.0.1:5173/?recovery=1' },
  )
})
test('redefinição atualiza senha e encerra sessão', async () => {
  history.replaceState(null, '', '/?recovery=1')
  const f = fixture()
  render(<AdminAccess client={f.client} />)
  await screen.findByRole('heading', { name: 'Definir nova senha' })
  fireEvent.change(screen.getByLabelText('Nova senha'), {
    target: { value: 'new-password-123' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar nova senha' }))
  await screen.findByText('Senha atualizada. Entre com a nova senha.')
  expect(f.auth.updateUser).toHaveBeenCalledWith({
    password: 'new-password-123',
  })
  expect(f.auth.signOut).toHaveBeenCalled()
})

test('link de recuperação sem sessão não permite alterar senha', async () => {
  history.replaceState(null, '', '/?recovery=1')
  const f = fixture([], false)
  render(<AdminAccess client={f.client} />)
  await screen.findByRole('heading', { name: 'Link inválido ou expirado' })
  expect(screen.queryByRole('button', { name: 'Salvar nova senha' })).toBeNull()
  expect(f.auth.updateUser).not.toHaveBeenCalled()
})

test('renovação seguida de sessão inválida retira acesso', async () => {
  const f = fixture()
  render(<AdminAccess client={f.client} />)
  await screen.findByRole('heading', { name: a.name })
  f.auth.getUser.mockResolvedValue({
    data: { user: { id: 'owner' } },
    error: new Error(),
  })
  act(() => f.event('TOKEN_REFRESHED'))
  expect(screen.queryByText(a.name)).toBeNull()
  await screen.findByText(/Sua sessão não pôde ser validada/)
})

test('erro retornado pelo SDK na solicitação não anuncia sucesso nem expõe conta', async () => {
  const f = fixture([], false)
  f.auth.resetPasswordForEmail.mockResolvedValue({
    error: new Error('User not found: test@example.invalid'),
  })
  render(<AdminAccess client={f.client} />)
  fireEvent.click(
    await screen.findByRole('button', { name: 'Esqueci minha senha' }),
  )
  fireEvent.change(screen.getByLabelText('E-mail'), {
    target: { value: 'test@example.invalid' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar instruções' }))
  await screen.findByText(
    'Não foi possível enviar as instruções agora. Tente novamente em instantes.',
  )
  expect(screen.queryByText(/Se houver uma conta elegível/)).toBeNull()
  expect(screen.queryByText(/User not found/)).toBeNull()
  expect(
    (
      screen.getByRole('button', {
        name: 'Enviar instruções',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(false)
})
