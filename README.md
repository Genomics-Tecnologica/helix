# Project Helix

Helix é o codinome do produto da Genomics: uma proposta de solução de agendamento white-label, inicialmente voltada a barbearias, com possibilidade futura de outros segmentos.

O repositório contém a fundação H01: aplicações Flutter e React com telas iniciais, testes mínimos e verificações de qualidade. Não há funcionalidades de negócio, autenticação ou backend. O escopo funcional da primeira versão e suas regras detalhadas ainda serão definidos.

## Estrutura

```text
apps/
  mobile/  # App Flutter: projetos Android e iOS
  web/     # Uma aplicação React + TypeScript + Vite
docs/      # Documentação do projeto
.github/workflows/  # Qualidade independente por aplicação
.editorconfig
.gitattributes
.gitignore
.node-version
```

## Desenvolvimento local

Versões de referência: Flutter **3.47.7** (Dart **3.13.5**), Node **24.22.0** e npm **11.19.1**. Não há gerenciador de monorepo nem instalação na raiz; cada aplicação possui seu lockfile.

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

Cada aplicação separa composição (`app`), funcionalidades (`features`) e reutilização comprovada (`shared`). Uma funcionalidade começa com os arquivos de que precisa, sem camadas obrigatórias. A tela de fundação é provisória.

No Flutter, execute `dart format --output=none --set-exit-if-changed lib test`, `flutter analyze` e `flutter test`. Na web, execute `npm.cmd run format:check`, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` e `npm.cmd run build`.

Adotamos **Native First / Theme First**: recursos nativos primeiro, aparência centralizada em temas e CSS antes de componentes próprios. O Genomics Design System permanece independente; sua integração será avaliada quando adequada, sem dependência obrigatória do Button V1 experimental.

Use branches específicas a partir da `main` (`chore/`, `feat/`, `fix/` ou `docs/`) e commits pequenos e descritivos. A H01 usa `chore/helix-monorepo-foundation`. Não há remoto configurado: sua URL permanece pendente. Push, Pull Request, merge e publicação exigem autorização própria.

## Documentação

- [Diretrizes de trabalho](AGENTS.md)
- [Visão e contexto do produto](docs/produto.md)
- [Decisões confirmadas e pendências](docs/decisoes.md)
- [Comandos, convenções, CI e validação da H01](docs/desenvolvimento.md)
