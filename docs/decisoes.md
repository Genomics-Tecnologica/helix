# Decisões

## Confirmadas

- Flutter para o app.
- React com TypeScript e Vite como base inicial do painel web.
- npm para gerenciar dependências web.
- ESLint para análise do código web.
- Um repositório com apps/mobile, apps/web e docs.

### H01 — Fundação do monorepo (18/11/2026)

- Uma aplicação Flutter convencional com projetos Android/iOS e uma aplicação React para comportar futuramente painel e agendamento público. Sem novos pacotes, submodules ou ferramentas de orquestração de monorepo.
- Organização por funcionalidades em ambas: `app`, `features` e `shared`. Criar arquivos conforme a necessidade, sem camadas vazias ou abstrações antecipadas.
- Native First / Theme First: Material 3 e temas nativos Light/Dark no Flutter; HTML semântico e CSS na web. Cores iniciais são técnicas e provisórias, não uma identidade de marca aprovada.
- Nenhuma biblioteca adicional de estado, navegação ou componentes nesta etapa. Criar código compartilhado somente diante de reutilização comprovada.
- Flutter 3.47.7 com Dart 3.13.5 como referência e versão exata do Flutter na CI. Node 24.22.0 em `.node-version`, npm 11.19.1 como gerenciador de referência e lockfiles registrados por aplicação.
- Testes de widgets com `flutter_test`, análise com `flutter_lints` e formatação Dart. Na web: TypeScript em modo estrito, Vitest, Testing Library e jsdom para renderização, ESLint para lint e Prettier para formatação. TypeScript 6.0.3, compatível com o parser ESLint adotado; o TypeScript 7 do template não foi mantido.
- GitHub Actions independentes por aplicação, para Pull Requests e pushes na `main`, sem publicação. A execução remota depende da configuração futura de um repositório GitHub.
- Genomics permanece independente e não é uma dependência da H01. Não integrar o Button V1 experimental.
- Regras críticas serão centralizadas no futuro backend, com isolamento multiempresa e prevenção de conflitos de reserva. A tecnologia desse backend ainda não foi aprovada.
- Branches específicas para trabalho; sem merge ou publicação automática. A tarefa H01 autoriza commits locais após revisão, mas não push ou Pull Request.

### H01.1 — Integração GitHub e política H-GIT-01

- O repositório oficial é `Genomics-Tecnologica/helix`, em `https://github.com/Genomics-Tecnologica/helix`; `origin` aponta para sua URL Git HTTPS. GitHub é a fonte única de verdade para os ambientes locais e na nuvem.
- A política H-GIT-01, detalhada em `AGENTS.md` e `docs/desenvolvimento.md`, substitui as restrições históricas da H01 sobre push/PR: entregas verificadas devem ser publicadas em branch e submetidas a PR para `main`. Merge continua condicionado à aprovação dos testes, da CI e da entrega, com autorização de integração.
- A H01.1 preserva o commit `5edb876` e a `main` local em `58a2c6c`. Os históricos local e remoto foram iniciados independentemente; após diagnóstico, foi autorizada sua conciliação com um commit de merge apenas na branch H01, mantendo o README completo da H01 e ambos os históricos. Sem force push ou reescrita.
- Após a integração autorizada, sincronizar todos os ambientes disponíveis e excluir branches concluídas/remover worktrees obsoletos apenas após confirmar integração e ausência de trabalho pendente. Ambientes inacessíveis e entregas incompletas devem permanecer explicitamente registrados.

### H-GIT-02 — Conventional Commits e versões

- Complementa a H-GIT-01 e orienta todas as implementações futuras, mantendo o GitHub como fonte única de verdade. Novos commits e títulos de PR seguem Conventional Commits 1.0.0, com escopo obrigatório no Helix e descrições em português brasileiro. Escopos, tipos e exemplos estão em `docs/desenvolvimento.md`.
- Commits pequenos e coerentes, versões publicadas em SemVer e identificação explícita de mudanças incompatíveis com `!` ou `BREAKING CHANGE:`. Mensagens históricas não serão reescritas para adequação.
- Preferir squash merge com mensagem final convencional após aprovação/autorização. Preservar a exceção da H01: integração por merge commit para manter `5edb876` como ancestral da `main`.
- Manter recomendações e ferramentas oficiais já adotadas, sem regras de lint ou dependências adicionais sem benefício comprovado. A validação automática de mensagens/títulos foi considerada, mas não implementada; preferir integração leve ao GitHub Actions quando justificada.

### H02.1 — Fundação do backend e isolamento multiempresa

- Supabase e PostgreSQL aprovados para o backend; Supabase Auth é a fonte de identidade. Não duplicar usuários em tabela própria, introduzir ORM, servidor próprio ou `apps/api` nesta etapa.
- Desenvolvimento local com Supabase CLI 3.2.0 fixada, PostgreSQL 17 e Docker. O manifesto privado da raiz contém apenas ferramentas/comandos de desenvolvimento, sem workspace npm, aplicação ou pacote compartilhado. Não exige projeto remoto contratado, login ou vínculo com Supabase hospedado.
- `public.businesses`: UUID, nome obrigatório não vazio e data de criação. `public.memberships`: PK composta `(business_id, user_id)`, FKs para empresa e `auth.users`, papel obrigatório `owner`/`member` e data de criação. Exclusões administrativas de empresa/identidade removem seus vínculos. Índice pelo usuário para leitura e integridade referencial.
- Clientes autenticados podem somente ler as próprias memberships e empresas vinculadas, por RLS. Nenhum grant de escrita para `anon`, `authenticated` ou `service_role`. Papéis `owner` e `member` representam o vínculo, sem antecipar capacidades de gerenciamento pelo cliente.
- Administração inicial via conexão local `postgres`; `helix_admin.create_business` cria empresa e responsável atomicamente. Função SECURITY INVOKER, search_path vazio, schema não exposto pela API e execução revogada dos papéis de API. Vínculos adicionais são inseridos por administração local. Sem cadastro público, convites ou funções SECURITY DEFINER.
- A autorização usa `auth.uid()` e vínculos persistidos; ignora `user_metadata` ou empresa enviada pelo cliente. API expõe somente `public`; exposição automática de novas tabelas desativada na configuração local. Cadastro público e login anônimo desativados.
- Testes pgTAP com roles `authenticated`/`anon`, claims distintos e transações descartáveis. Workflow próprio executa migrações, lint e isolamento no Docker do runner, sem deploy ou banco remoto.
- A H01 foi integrada em `11e3aec` pelo PR #1, com CIs pós-merge aprovadas. A H02.1 parte dessa `origin/main`, preservando os dois históricos e `5edb876`.


### P01 — Direção de produto e princípios de experiência (19/11/2026)

- Helix é um produto único e white-label, com funcionalidades e evolução compartilhadas. As marcas variam em identidade visual, nome e presença nas lojas; customizações funcionais exclusivas não fazem parte da oferta.
- O mercado inicial é o de barbearias de todos os portes, sem implicar aprovação automática de todos os recursos de redes no MVP.
- Um proprietário poderá administrar diferentes marcas com um único acesso, preservando a segregação operacional e de dados entre empresas. O modelo detalhado de unidades e vínculos será especificado posteriormente.
- O app próprio da marca é o canal principal de experiência do consumidor. O link público, divulgado opcionalmente pela barbearia/profissional, permite agendamento sem conta e poderá apresentar chamadas para instalar o aplicativo. A reserva não dependerá da instalação.
- Há contextos de uso distintos para consumidor, profissional e proprietário/gestão, com padrões de experiência consistentes.
- A base de experiência está aprovada com seis princípios: (1) clareza imediata; (2) menor esforço possível; (3) complexidade progressiva; (4) resposta rápida e previsível; (5) consistência entre experiências; (6) confiança e controle.
- A referência de fluidez inclui Uber e Nubank, como inspiração conceitual e sem cópia de interfaces.
- A Home do consumidor terá agendamento como ação principal; seções complementares são padronizadas, automáticas e aparecem conforme conteúdo disponível. Conteúdo comercial poderá ser integrado em seções próprias, com hierarquia controlada pelo Helix, sem editor livre.
- A linguagem visual terá bases neutras Light/Dark e cores principais/de apoio originadas da marca, preservando contraste, semântica e acessibilidade. O estudo HTML inicial é conceitual e não está aprovado como interface de produção.
- Para o aplicativo, estão aprovadas opções de autenticação por e-mail e senha, Google e Apple. Campos adicionais obrigatórios de perfil não foram definidos; coleta progressiva e baixa fricção orientam a futura especificação.

**Limites:** decisões acima são diretrizes de produto e experiência; não autorizam implementação da Home, publicação de apps, módulo de comércio/publicidade, fluxos detalhados, novas dependências, configuração remota ou definição implícita do MVP. A priorização do mapa de capacidades e a estratégia de distribuição nas lojas permanecem pendentes. Detalhes e contexto estão em [produto.md](produto.md).

### P02 — IA transversal como fundamento estratégico (19/11/2026)

- IA poderá atuar transversalmente em inteligência operacional, gestão, relacionamento comercial e eficiência interna da plataforma, sem exigir chatbot ou interface específica.
- Priorizar soluções determinísticas e estatísticas suficientes antes de adotar ML ou modelos generativos; cada uso de IA exigirá necessidade concreta, retorno mensurável e custo controlado.
- Buscar baixo custo marginal de escala, não custo zero: avaliar execução local ou sob demanda, limites e monitoramento de uso conforme o caso.
- Respeitar privacidade, minimização de dados e isolamento entre empresas. Regras críticas de autorização, reservas e consistência permanecem determinísticas no backend.
- Preparar dados confiáveis proporcionalmente às funcionalidades desenvolvidas, sem adicionar coleta, telemetria ou infraestrutura especulativa.
- **Esta aprovação é estratégica:** não aprova pacotes de IA, agentes, RAG, MCP, banco vetorial, provedores, serviços pagos nem implementação imediata. Primeiros experimentos serão definidos após o mapa de capacidades.

## Pendências

- Configuração de produção do Supabase, segredos, recuperação/backups e ciclo de vida de acessos; não implementados na H02.1.
- Necessidade futura de bibliotecas de componentes e gerenciamento de estado; nenhuma será introduzida na H01.
- Estrutura e ferramentas do design system.
- Hospedagem, pagamentos e notificações.
- Escopo da primeira versão e regras de negócio.
- Priorização dos primeiros casos de uso e experimentos de IA transversal.
- Disponibilizar Docker/WSL neste Windows para repetir a validação do banco no checkout local; sincronização do Codex na nuvem ainda não verificada nesta sessão.
- Estratégia de distribuição e identificadores definitivos dos aplicativos por marca, assinatura e publicação Android/iOS. Os identificadores `com.example` gerados são provisórios.

A visão e o contexto do produto estão em [produto.md](produto.md). As escolhas confirmadas não indicam que as aplicações ou ferramentas já foram implementadas.

### H03.1 — Fundação visual

- Identidade local tipada do Helix: identificador técnico, nome de exibição, principal e secundária opcional. Sem banco, administração ou distribuição white-label.
- Material 3 com `fromSeed` e sobrescritas pontuais no Flutter; propriedades semânticas CSS e preferência nativa de aparência no React. Sistema por padrão, seleção técnica em memória na raiz.
- Superfícies neutras e valores provisórios; primary e secondary preservam exatamente as cores do cliente nos dois modos. Secundária ausente reutiliza a principal. Conforme ajuste aprovado, não há substituição automática por contraste; conteúdo branco/preto e composição neutra de controles atendem à legibilidade sem modificar a marca. Detalhes e limitações em [temas.md](temas.md).
- Preservam-se clareza imediata, menor esforço, complexidade progressiva, resposta previsível, consistência e confiança/controle. Sem experiências de consumidor, profissional ou proprietário; Genomics independente.

### H03.1 — Ajuste: cores pertencem ao cliente

- Decisão aprovada: preservar integralmente primary/secondary em Light e Dark. Revogada a substituição automática por cores neutras por contraste insuficiente.
- Conteúdo sobre ação continua branco/preto por contraste. Bordas neutras delimitam botões; controles sobre superfícies neutras usam foco/conteúdo neutros quando necessário. A composição do controle não altera a configuração ou os papéis de marca.
- Acessibilidade depende do contexto de uso; não se garante contraste de qualquer cor como texto ou contorno. Sem editor, validação completa ou geração/ajuste de paletas; contrato mínimo e dependências preservados.

### H03.2 / H04.1 — Fundação operacional aprovada

- Suporte estrutural multiunidade, piloto inicial com uma unidade. Bootstrap administrativo cria unidade inicial; catálogo pertence à empresa e preço/duração pertencem à unidade (centavos inteiros BRL/minutos positivos).
- Profissionais são registros operacionais sem Auth obrigatório, podem atuar em múltiplas unidades da mesma empresa e oferecer serviços por unidade. Associação entre marcas/identidade autenticada fica futura.
- Seis tabelas operacionais, FKs compostas por empresa, leitura por membership e INSERT/UPDATE apenas por owner. Sem DELETE API ou cascatas operacionais. Desativação preserva dados; disponibilidade será especificada na H04.2.
- Ajuste técnico mínimo: trigger invoker somente para imutabilidade de business_id; demais invariantes por constraints. Contrato de create_business preservado, incluindo unidade na transação; INSERT administrativo direto não aciona bootstrap. Detalhes em [backend-local.md](backend-local.md).
- Sem telas, agendamento, horários, convites, novas dependências, serviços ou infraestrutura.

### H04.2 — Acesso administrativo mínimo

- A H04.2 desta entrega é acesso administrativo; a referência anterior à H04.2 como disponibilidade foi superada pelo sequenciamento aprovado. Jornadas/horários permanecem futuros e não foram implementados.
- React com cliente oficial Supabase único: e-mail/senha, sessão e renovação do SDK, recuperação nativa, logout local e contexto empresarial em memória. Apenas memberships owner persistidas permitem o painel; sem alterações nas permissões de leitura RLS existentes.
- Uma empresa selecionada automaticamente; várias exigem escolha. Dados do contexto anterior são removidos na troca ou invalidação de sessão. Sem gestão operacional até a H04.3.
- Captura de e-mails somente local; redirect explícito 127.0.0.1:5173. Signup permanece desativado. Provisionamento por Auth Admin API e create_business, conforme [acesso-administrativo.md](acesso-administrativo.md).
