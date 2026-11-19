# H04.2 — Acesso administrativo mínimo

## Fluxo e segurança

A raiz da aplicação React contém login por e-mail/senha, solicitação/redefinição de senha, seleção de empresa e área administrativa inicial. Não há cadastro público ou gestão operacional. A demonstração H03.1 permanece em `/theme-demo`; sua configuração de marca e os valores exatos das cores foram preservados.

Há uma única instância de `@supabase/supabase-js` em `app/supabase.ts`. O SDK gerencia persistência, armazenamento e renovação da sessão; não há armazenamento próprio de tokens. Durante recuperação e validação, só se mostra carregamento. `getSession` recupera a sessão e `getUser` valida a identidade pela API antes da consulta de memberships. Eventos de autenticação e retorno de foco revalidam o acesso. Callbacks não aguardam chamadas do SDK para evitar bloqueios; respostas antigas são descartadas por geração.

A consulta exige user_id validado e role owner persistida, com join de businesses sob RLS. Metadados do Auth não autorizam nada. Sem owners, inclusive contas somente member, há explicação e opção de sair. Uma empresa é selecionada automaticamente; várias exigem escolha. Seleção somente em memória e reconstruída após recarregar. Trocar empresa desmonta o conteúdo do contexto anterior. Não existem consultas operacionais nesta entrega.

Logout oculta imediatamente conteúdo protegido e usa signOut local do SDK (esta sessão, sem encerrar outros dispositivos). Falhas mantêm o conteúdo oculto e oferecem repetição. Eventos SIGNED_OUT, falha de validação e falha de consulta removem acesso. Todas as chamadas futuras devem continuar sob RLS: o estado React não é uma fronteira de segurança.

**Limite do contrato existente:** members continuam tendo leitura no backend conforme H02.1/H04.1. A restrição ao painel é uma regra da interface; não foi alterada a autorização de leitura por membership. Escritas operacionais continuam exigindo owner no banco. Nenhuma política, função SQL ou papel foi adicionado.

Revogação remota não é instantânea para JWTs de acesso já emitidos; segue a validade e os mecanismos do Supabase. Revalidamos ao receber eventos/renovação e ao retornar foco, sem polling ou renovação manual. Não prometemos detecção imediata de revogação enquanto a tela permanece aberta.

## Configuração local

1. Na raiz, `npm ci` e `npm run db:start` (Docker Linux disponível).
2. Em apps/web, `npm ci` e copie `.env.example` para `.env.local`.
3. Obtenha a URL e chave **publishable** local com `npx supabase status` na raiz. A chave anon legada pública também é aceita. Copie somente URL e chave pública para `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Em apps/web, `npm run dev -- --host 127.0.0.1`, abra `http://127.0.0.1:5173`.

Arquivos `.env.local` são ignorados pelo Git. Variáveis VITE são públicas e incorporadas ao build: nunca inserir service_role, sb_secret, JWT secret ou senha nesses arquivos. Sem configuração, a UI apresenta orientação em vez de tentar autenticar.

O Supabase CLI mantém signup desativado. A captura local de e-mails foi habilitada em `[local_smtp]`; consulte o endereço Mailpit no status. O redirecionamento autorizado é exatamente `http://127.0.0.1:5173/?recovery=1`. Não use localhost, portas diferentes ou URL hospedada para esse teste. A URL é explícita no código e no config; produção exige revisão própria, não está configurada.

## Provisionamento descartável, sem interface administrativa

Use somente o Supabase local. As chaves administrativas obtidas pelo status ficam exclusivamente no terminal/backend de desenvolvimento. Não as coloque no navegador nem registre a saída completa do status em commits ou logs compartilhados.

Para cada identidade de teste, configure no terminal variáveis temporárias `HELIX_LOCAL_URL`, `HELIX_LOCAL_ADMIN_KEY` (service_role local), `HELIX_TEST_EMAIL` e `HELIX_TEST_PASSWORD` (ao menos 12 caracteres). Defina valores descartáveis; não reutilize credenciais reais. Em apps/web, execute via Node:

```sh
node --input-type=module <<'JS'
import { createClient } from '@supabase/supabase-js'
const admin = createClient(process.env.HELIX_LOCAL_URL, process.env.HELIX_LOCAL_ADMIN_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const { data, error } = await admin.auth.admin.createUser({
  email: process.env.HELIX_TEST_EMAIL,
  password: process.env.HELIX_TEST_PASSWORD,
  email_confirm: true,
})
if (error) throw new Error('Não foi possível criar a identidade local')
console.log(data.user.id)
JS
```

Esse exemplo usa a API administrativa oficial; não insere usuários diretamente em auth.users. No PowerShell, execute o mesmo JavaScript por arquivo temporário ou stdin compatível. Repita para um owner e um member; opcionalmente crie usuário sem vínculo e owner de empresa única. Limpe as variáveis administrativas após o uso.

Na raiz, abra `docker exec -it supabase_db_helix psql -U postgres -d postgres`. Substitua os UUIDs abaixo pelos retornados pela API:

```sql
select helix_admin.create_business('Barbearia Aurora', '<UUID_OWNER>'::uuid);
select helix_admin.create_business('Barbearia Horizonte', '<UUID_OWNER>'::uuid);
-- Cada chamada cria também a unidade inicial, conforme H04.1.
insert into public.memberships (business_id, user_id, role)
values ('<UUID_EMPRESA_AURORA>'::uuid, '<UUID_MEMBER>'::uuid, 'member');
```

O mesmo owner possui duas empresas e deve ver a seleção. Member deve receber estado sem acesso administrativo. Para validar seleção automática, crie outra identidade e apenas uma empresa com create_business. Nunca use a chave administrativa no cliente React para contornar RLS. Reset somente em banco local descartável, pois remove fixtures.

## Recuperação nativa

A solicitação chama resetPasswordForEmail e sempre responde genericamente, sem confirmar existência de conta. A mensagem não garante entrega; o usuário pode solicitar novamente. O e-mail capturado no Mailpit contém o link oficial do Auth. Após verificar o link, o SDK estabelece a sessão e o evento PASSWORD_RECOVERY/URL local apresenta redefinição. updateUser altera a senha, a sessão é encerrada e o usuário entra com a nova senha. Links inválidos/expirados sem sessão oferecem nova solicitação. Não há SMTP externo.

## Verificações e limites

Testes Vitest usam mocks para estados, falhas, concorrência e fluxo da UI; não comprovam Auth real. A validação integrada local e as capturas são registradas separadamente na entrega. Avaliação completa com leitores de tela, navegadores adicionais e revisão de segurança de produção continuam pendentes.

Produção exige projeto, chave pública, domínios/redirects HTTPS, entrega de e-mails, política de sessão e proteção operacional próprias. Nenhum desses serviços foi configurado ou publicado na H04.2.

## Evidências da entrega — 19/11/2026

- React: Prettier, ESLint, TypeScript, **22 testes Vitest** e build Vite aprovados. Mocks cobrem sessão inicial/recuperada/inválida, login válido/inválido, carregamento, logout, owner único/múltiplo, member/sem vínculo, troca, falha de consulta, resposta antiga e recuperação/redefinição.
- Banco: reset integral, lint sem erros e **376 asserções pgTAP aprovadas** após limpar as fixtures da integração. Uma tentativa anterior com fixtures persistidas falhou nas contagens absolutas esperadas pelas suítes; nenhuma suíte foi alterada para contornar isso.
- Integração real Chromium + Supabase local: quatro identidades descartáveis criadas via Auth Admin API, empresas via create_business, login, consulta sob RLS, owner único/múltiplo, member/sem vínculo, sessão após reload, troca e logout aprovados. Somente a chave pública foi usada no navegador.
- Recuperação real: solicitação na UI, e-mail no Mailpit, link Auth, nova senha, logout e login com a nova senha aprovados. Não é somente teste por mocks.
- Ambiente: o health check Auth do container tentou usar o proxy e recebeu 403; usamos `supabase start --ignore-health-check`. A API Auth e PostgREST responderam HTTP 200 e os fluxos reais acima passaram. Isso é uma limitação deste host; não mudamos o health check ou config para mascará-la.
- Visual: Light/Dark desktop e mobile (360px), foco, texto 200%; estados vazio real e carregamento/erro com resposta API controlada (simulação visual). Capturas sem credenciais reais; zoom CSS200% é inspeção de layout, não comprovação de todos os controles de zoom nativos ou leitores de tela.
- Dependência direta adicionada: cliente oficial `@supabase/supabase-js` 2.119.2, com transitivas no lockfile. Nenhuma biblioteca de UI, estado, formulários ou navegação adicionada.

Capturas principais, com nomes fictícios:

- [Login Light](evidencias/h04.2/login-light.png)
- [Seleção Dark](evidencias/h04.2/selecao-dark.png)
- [Painel mobile Dark](evidencias/h04.2/painel-mobile-dark.png)

As capturas demonstram a interface, não substituem testes de autorização, acessibilidade completa ou revisão de produção. CI e SHA final devem ser conferidos no PR.

## Ajustes finais do PR #7 — 19/11/2026

O retorno `error` de resetPasswordForEmail agora interrompe o caminho de sucesso. A UI informa falha temporária sem reproduzir a mensagem do SDK ou revelar existência de conta. O teste de sucesso foi preservado e o teste novo exige mensagem genérica de erro, ausência de sucesso e possibilidade de tentar novamente. Total atualizado: **23 testes Vitest aprovados**, além de formatação, ESLint, TypeScript e build.

O cartão de login ficou mais compacto, com campos e ações alinhados. A seleção de empresas usa opções neutras, com hover por fundo/borda, foco visível e estado ativo; Entrar permanece a ação principal de marca. O painel mantém apenas título, explicação e ações, com espaçamentos e hierarquia ajustados para mobile. As cores configuradas, arquitetura, dependências, sessões, RLS e funcionalidades permanecem preservadas.

Capturas atuais substituem a aparência anterior. As três experiências foram revisadas em Chromium, 1100px/360px, Light/Dark, teclado Tab/Enter, foco, texto 200% e zoom CSS200% (sem alegar cobertura de todos os controles nativos de zoom). O fluxo real local de recuperação foi reexecutado com sucesso: solicitação → Mailpit → link Auth → nova senha → logout → login. O caso de erro retornado pelo SDK é coberto por mock, sem confundi-lo com essa integração real. Permanece o workaround local do health check/proxy descrito acima.

| Experiência | Desktop Light | Desktop Dark | Mobile Light | Mobile Dark |
| --- | --- | --- | --- | --- |
| Login | [captura](evidencias/h04.2/login-desktop-light.png) | [captura](evidencias/h04.2/login-desktop-dark.png) | [captura](evidencias/h04.2/login-mobile-light.png) | [captura](evidencias/h04.2/login-mobile-dark.png) |
| Seleção | [captura](evidencias/h04.2/selecao-desktop-light.png) | [captura](evidencias/h04.2/selecao-desktop-dark.png) | [captura](evidencias/h04.2/selecao-mobile-light.png) | [captura](evidencias/h04.2/selecao-mobile-dark.png) |
| Painel | [captura](evidencias/h04.2/painel-desktop-light.png) | [captura](evidencias/h04.2/painel-desktop-dark.png) | [captura](evidencias/h04.2/painel-mobile-light.png) | [captura](evidencias/h04.2/painel-mobile-dark.png) |
