# Project Helix

Helix é o codinome do produto da Genomics: uma proposta de solução de agendamento white-label, inicialmente voltada a barbearias, com possibilidade futura de outros segmentos.

O repositório contém a fundação H01 (Flutter e React) e a entrega H02.1 de dados e autorização com Supabase/PostgreSQL: empresas, vínculos e isolamento por RLS. Não há interfaces de login ou funcionalidades de agendamento. O escopo funcional da primeira versão e suas regras detalhadas ainda serão definidos.

## Estrutura

```text
apps/
  mobile/  # App Flutter: projetos Android e iOS
  web/     # Uma aplicação React + TypeScript + Vite
docs/      # Documentação do projeto
supabase/  # Configuração local, migrações e testes de isolamento
.github/workflows/  # Qualidade independente por aplicação
.editorconfig
.gitattributes
.gitignore
.node-version
```

## Desenvolvimento local

Versões de referência: Flutter **3.47.7** (Dart **3.13.5**), Node **24.22.0**, npm **11.19.1** e Supabase CLI **3.2.0**. Não há gerenciador de monorepo; cada aplicação possui seu lockfile. O manifesto privado da raiz instala somente ferramentas do backend.

Flutter, a partir da raiz:

```powershell
cd apps/mobile
flutter pub get
flutter devices
flutter run -d <id-do-dispositivo-Android-ou-iOS>
```

Android exige SDK/JDK; iOS exige macOS/Xcode. O app contém somente essas duas plataformas, mesmo que o SDK local também liste navegadores e Windows.

Web, em outro terminal a partir da raiz:

```powershell
cd apps/web
npm.cmd ci
npm.cmd run dev
```

Use a URL exibida pelo Vite. Em shells sem a restrição de `npm.ps1`, `npm` equivale a `npm.cmd`; não é necessário alterar a política do PowerShell.

## Organização e qualidade

Backend local, na raiz, após disponibilizar Docker com containers Linux:

```powershell
npm.cmd ci
npm.cmd run db:start
npm.cmd run db:reset
npm.cmd run db:lint
npm.cmd run db:test
```

`db:reset` apaga e recria os dados **locais** do projeto pelas migrações; use apenas em ambiente descartável. `db:stop` encerra o ambiente. Não é necessário contratar um projeto remoto. Instalação Docker/WSL, administração local e limites da validação estão no [guia do backend](docs/backend-local.md).

Cada aplicação separa composição (`app`), funcionalidades (`features`) e reutilização comprovada (`shared`). Uma funcionalidade começa com os arquivos de que precisa, sem camadas obrigatórias. A tela de fundação é provisória.

No Flutter, execute `dart format --output=none --set-exit-if-changed lib test`, `flutter analyze` e `flutter test`. Na web, execute `npm.cmd run format:check`, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` e `npm.cmd run build`.

Adotamos **Native First / Theme First**: recursos nativos primeiro, aparência centralizada em temas e CSS antes de componentes próprios. O Genomics Design System permanece independente; sua integração será avaliada quando adequada, sem dependência obrigatória do Button V1 experimental.

O GitHub [Genomics-Tecnologica/helix](https://github.com/Genomics-Tecnologica/helix) é a fonte única de verdade. Siga a H-GIT-01: consulte o remoto, sincronize a base com `origin/main` e crie branches curtas (`chore/`, `feat/`, `fix/` ou `docs/`) com commits pequenos. Ao concluir, execute verificações, faça push e abra PR para `main`; merge exige aprovação dos testes, da CI e da entrega. Após integração autorizada, sincronize os ambientes disponíveis e limpe branches/worktrees concluídos com segurança. A H01 usa `chore/helix-monorepo-foundation`. Publicação de aplicações ou pacotes exige autorização específica.

## Documentação

- [Diretrizes de trabalho](AGENTS.md)
- [Visão e contexto do produto](docs/produto.md)
- [Decisões confirmadas e pendências](docs/decisoes.md)
- [Comandos, convenções, CI e validação da H01](docs/desenvolvimento.md)
- [Backend local: Supabase, PostgreSQL e isolamento multiempresa](docs/backend-local.md)
