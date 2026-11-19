import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'

type Business = { id: string; name: string }
type Access = {
  status: 'loading' | 'login' | 'ready' | 'error'
  businesses: Business[]
}

export function AdminAccess({ client }: { client: SupabaseClient | null }) {
  const [access, setAccess] = useState<Access>({
    status: 'loading',
    businesses: [],
  })
  const [selected, setSelected] = useState<Business | null>(null)
  const [mode, setMode] = useState<'login' | 'request' | 'reset'>(() =>
    new URLSearchParams(location.search).get('recovery') === '1'
      ? 'reset'
      : 'login',
  )
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const generation = useRef(0)
  const signingOut = useRef(false)
  const selectedId = useRef<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (access.status === 'ready') heading.current?.focus()
  }, [access.status, selected?.id])

  useEffect(() => {
    if (!client) return
    let alive = true
    const validate = async () => {
      if (signingOut.current) return
      const ticket = ++generation.current
      setAccess({ status: 'loading', businesses: [] })
      setSelected(null)
      try {
        const {
          data: { session },
          error: sessionError,
        } = await client.auth.getSession()
        if (!alive || ticket !== generation.current) return
        if (sessionError || !session) {
          selectedId.current = null
          setAccess({ status: 'login', businesses: [] })
          return
        }
        // getSession recupera tokens; getUser valida a identidade no servidor.
        const {
          data: { user },
          error,
        } = await client.auth.getUser()
        if (!alive || ticket !== generation.current) return
        if (error || !user) {
          setMessage('Sua sessão não pôde ser validada. Entre novamente.')
          setAccess({ status: 'login', businesses: [] })
          return
        }
        const result = await client
          .from('memberships')
          .select('business_id, businesses!inner(id, name)')
          .eq('user_id', user.id)
          .eq('role', 'owner')
        if (!alive || ticket !== generation.current) return
        if (result.error) throw result.error
        const businesses = (result.data ?? [])
          .map((row) => row.businesses as unknown as Business)
          .sort((a, b) => a.name.localeCompare(b.name))
        const current = businesses.find((b) => b.id === selectedId.current)
        const next = current ?? (businesses.length === 1 ? businesses[0] : null)
        selectedId.current = next?.id ?? null
        setSelected(next)
        setAccess({ status: 'ready', businesses })
      } catch {
        if (alive && ticket === generation.current) {
          setAccess({ status: 'error', businesses: [] })
        }
      }
    }
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event) => {
      // Nunca aguardar chamadas do SDK dentro do callback de autenticação.
      ++generation.current
      setSelected(null)
      setAccess({
        status: event === 'SIGNED_OUT' ? 'login' : 'loading',
        businesses: [],
      })
      if (event === 'SIGNED_OUT') {
        selectedId.current = null
        setMode('login')
      } else {
        if (event === 'PASSWORD_RECOVERY') setMode('reset')
        queueMicrotask(() => {
          if (alive) void validate()
        })
      }
    })
    void validate()
    const onFocus = () => {
      if (document.visibilityState === 'visible') void validate()
    }
    window.addEventListener('focus', onFocus)
    return () => {
      alive = false
      subscription.unsubscribe()
      window.removeEventListener('focus', onFocus)
    }
  }, [client])

  async function logout() {
    signingOut.current = true
    ++generation.current
    selectedId.current = null
    setSelected(null)
    setAccess({ status: 'login', businesses: [] })
    setMode('login')
    setBusy(true)
    const { error } = await client!.auth
      .signOut({ scope: 'local' })
      .catch(() => ({ error: true }))
    setMessage(
      error ? 'Não foi possível encerrar a sessão. Tente sair novamente.' : '',
    )
    setBusy(false)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    setBusy(true)
    setMessage('')
    try {
      if (mode === 'request') {
        // Redirecionamento fixo local, também autorizado no Supabase CLI.
        const { error } = await client!.auth.resetPasswordForEmail(
          String(values.get('email')),
          {
            redirectTo: 'http://127.0.0.1:5173/?recovery=1',
          },
        )
        if (error) throw error
        setMessage(
          'Se houver uma conta elegível, você receberá instruções para redefinir a senha.',
        )
      } else if (mode === 'reset') {
        const { error } = await client!.auth.updateUser({
          password: String(values.get('password')),
        })
        if (error) throw error
        await logout()
        history.replaceState(null, '', '/')
        setMessage('Senha atualizada. Entre com a nova senha.')
      } else {
        signingOut.current = false
        const { error } = await client!.auth.signInWithPassword({
          email: String(values.get('email')),
          password: String(values.get('password')),
        })
        if (error) throw error
      }
      form.reset()
    } catch {
      setMessage(
        mode === 'login'
          ? 'Não foi possível entrar. Confira e-mail e senha e tente novamente.'
          : mode === 'request'
            ? 'Não foi possível enviar as instruções agora. Tente novamente em instantes.'
            : 'Não foi possível redefinir a senha. Solicite um novo link e tente novamente.',
      )
    } finally {
      setBusy(false)
    }
  }

  function changeMode(next: 'login' | 'request') {
    setMode(next)
    setMessage('')
  }

  if (!client)
    return (
      <section>
        <h1>Acesso administrativo</h1>
        <p>
          Configure a conexão local com o Supabase conforme o guia de
          desenvolvimento.
        </p>
      </section>
    )
  if (access.status === 'loading')
    return (
      <section className="access-card" role="status" aria-busy="true">
        Validando acesso…
      </section>
    )
  if (access.status === 'error')
    return (
      <section>
        <h1>Acesso indisponível</h1>
        <p role="alert">
          Não foi possível consultar seus vínculos. Nenhuma empresa foi aberta.
        </p>
        <div className="actions">
          <button onClick={() => location.reload()}>Tentar novamente</button>
          <button className="neutral-action" onClick={() => void logout()}>
            Sair
          </button>
        </div>
      </section>
    )

  if (mode === 'reset' && access.status === 'login')
    return (
      <section className="access-card">
        <h1>Link inválido ou expirado</h1>
        <p>Solicite um novo link para redefinir sua senha.</p>
        <button onClick={() => changeMode('request')}>
          Solicitar novo link
        </button>
      </section>
    )

  const resetting = mode === 'reset' && access.status === 'ready'
  if (access.status === 'login' || mode === 'request' || resetting)
    return (
      <section className="access-card auth-card">
        <p className="eyebrow">Acesso administrativo</p>
        <h1>
          {mode === 'request'
            ? 'Recuperar senha'
            : resetting
              ? 'Definir nova senha'
              : 'Entre no Helix'}
        </h1>
        <p className="secondary-text">
          {resetting
            ? 'Escolha uma senha com pelo menos 12 caracteres.'
            : 'Use sua conta para acessar as empresas que você administra.'}
        </p>
        {message && <p role="status">{message}</p>}
        {mode === 'reset' && !resetting ? (
          <p>Link inválido ou expirado. Solicite uma nova recuperação.</p>
        ) : null}
        <form aria-busy={busy} onSubmit={(event) => void submit(event)}>
          {!resetting && (
            <label>
              E-mail
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={busy}
              />
            </label>
          )}
          {mode !== 'request' && (
            <label>
              {resetting ? 'Nova senha' : 'Senha'}
              <input
                name="password"
                type="password"
                autoComplete={resetting ? 'new-password' : 'current-password'}
                required
                minLength={resetting ? 12 : undefined}
                disabled={busy}
              />
            </label>
          )}
          <button disabled={busy}>
            {busy
              ? 'Aguarde…'
              : mode === 'request'
                ? 'Enviar instruções'
                : resetting
                  ? 'Salvar nova senha'
                  : 'Entrar'}
          </button>
        </form>
        <button
          className="neutral-action"
          disabled={busy}
          onClick={() => changeMode(mode === 'login' ? 'request' : 'login')}
        >
          {mode === 'login' ? 'Esqueci minha senha' : 'Voltar para entrada'}
        </button>
        {message.includes('encerrar') && (
          <button onClick={() => void logout()}>Tentar sair novamente</button>
        )}
      </section>
    )
  return (
    <section
      className="access-card context-card"
      key={selected?.id ?? 'selection'}
    >
      <p className="eyebrow">Área administrativa</p>
      <h1 ref={heading} tabIndex={-1}>
        {selected
          ? selected.name
          : access.businesses.length
            ? 'Escolha uma empresa'
            : 'Sem acesso administrativo'}
      </h1>
      {!access.businesses.length && (
        <p>
          Esta conta não possui vínculo de proprietário com uma empresa.
          Solicite acesso ao responsável.
        </p>
      )}
      {selected ? (
        <p className="secondary-text">
          A gestão operacional será disponibilizada na H04.3.
        </p>
      ) : (
        <div>
          {access.businesses.length > 0 && (
            <p className="secondary-text">
              Selecione a empresa que deseja administrar.
            </p>
          )}
          <ul className="business-list">
            {access.businesses.map((business) => (
              <li key={business.id}>
                <button
                  onClick={() => {
                    selectedId.current = business.id
                    setSelected(business)
                  }}
                >
                  <span>{business.name}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="actions context-actions">
        {selected && access.businesses.length > 1 && (
          <button
            className="neutral-action"
            onClick={() => {
              selectedId.current = null
              setSelected(null)
            }}
          >
            Trocar empresa
          </button>
        )}
        <button
          className="neutral-action"
          disabled={busy}
          onClick={() => void logout()}
        >
          Sair
        </button>
      </div>
    </section>
  )
}
