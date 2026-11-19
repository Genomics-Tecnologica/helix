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

## Pendências

- Backend, banco de dados e autenticação. Supabase é uma possibilidade, ainda não aprovada.
- Necessidade futura de bibliotecas de componentes e gerenciamento de estado; nenhuma será introduzida na H01.
- Estrutura e ferramentas do design system.
- Hospedagem, pagamentos e notificações.
- Escopo da primeira versão e regras de negócio.
- Primeiros casos de uso de IA.
- URL do remoto Git e habilitação/primeira execução da CI no GitHub.
- Estratégia de distribuição e identificadores definitivos dos aplicativos por marca, assinatura e publicação Android/iOS. Os identificadores `com.example` gerados são provisórios.

A visão e o contexto do produto estão em [produto.md](produto.md). As escolhas confirmadas não indicam que as aplicações ou ferramentas já foram implementadas.
