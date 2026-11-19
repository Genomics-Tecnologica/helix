# Desenvolvimento

## Estrutura e responsabilidades

```text
apps/mobile/
  android/                # Projeto oficial Android
  ios/                    # Projeto oficial iOS
  lib/
    app/app.dart          # Composição da aplicação
    app/theme/            # Temas Material 3
    features/foundation/  # Tela provisória de validação
    shared/               # Convenção; sem implementações compartilhadas
    main.dart
  test/
apps/web/
  src/
    app/                  # Composição da aplicação
    features/foundation/  # Tela provisória de validação
    shared/               # Convenção; sem implementações compartilhadas
    main.tsx
  tests/
docs/
.github/workflows/
```

Não há instalação na raiz. Execute cada ferramenta dentro da aplicação correspondente. Registre `pubspec.lock` e `package-lock.json`; não registre caches, caminhos pessoais, builds ou segredos.

Organize novas funcionalidades em `features/<nome>`, com apenas os arquivos necessários. `app` compõe funcionalidades e configura a aplicação; `shared` não importa funcionalidades e só recebe código com uso comum comprovado. Evite importações circulares e acesso a detalhes internos de outra funcionalidade. Não há obrigação de criar subpastas de domínio, apresentação ou infraestrutura.

As regras críticas de negócio pertencerão ao backend, ainda pendente. Flutter e React compartilharão contratos, não implementações em Dart/TypeScript. Não criar pacotes comuns antes de existir necessidade.

## Versões e ferramentas

- Flutter 3.47.7 stable, com Dart 3.13.5 incluído no SDK. A versão do Flutter está fixada no workflow mobile e o requisito Dart em `pubspec.yaml`.
- Node 24.22.0 em `.node-version`; npm 11.19.1 como referência em `packageManager`. Não é necessário instalar um gerenciador global de versões.
- A web utiliza TypeScript 6.0.3 para compatibilidade com `typescript-eslint`. As versões resolvidas das dependências estão nos lockfiles.
- `.editorconfig` define UTF-8, LF e indentação; `.gitattributes` normaliza texto no Git. Os formatadores oficiais de cada aplicação são a referência final.
- No PowerShell, use `npm.cmd` se `npm.ps1` estiver bloqueado. Não altere políticas de segurança para executar o projeto.

## Flutter

Na pasta `apps/mobile`:

```powershell
flutter doctor -v
flutter pub get
flutter devices
flutter run -d <id-do-dispositivo-Android-ou-iOS>
```

Qualidade (os mesmos controles da CI):

```powershell
flutter pub get --enforce-lockfile
dart format --output=none --set-exit-if-changed lib test
flutter analyze
flutter test
```

Para aplicar formatação, use `dart format lib test`. Para compilar Android em desenvolvimento, use `flutter build apk --debug`. O SDK/JDK Android e as licenças precisam estar disponíveis. Para compilar iOS, use macOS com Xcode e, quando necessário, suas ferramentas de dependências. `flutter build ios --simulator` valida o alvo de simulador nesse ambiente.

Somente Android e iOS foram gerados. Navegadores ou Windows listados pelo SDK não são alvos deste aplicativo. Identificadores `com.example`, ícones e configuração de assinatura do template não são decisões de publicação.

## React

Na pasta `apps/web`:

```powershell
npm.cmd ci
npm.cmd run dev
```

Qualidade:

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

`npm.cmd run format` aplica Prettier; `npm.cmd run test:watch` executa Vitest em modo de acompanhamento. `npm.cmd run preview` serve `dist` localmente após o build e não publica.

Vitest usa jsdom e Testing Library para verificar a renderização. ESLint verifica TypeScript/React e regras de hooks. Não há biblioteca visual, roteador ou gerenciador global de estado. Os testes também são verificados pelo TypeScript.

## Native First / Theme First e Genomics

Use widgets Material 3, temas e composição no Flutter; HTML semântico, CSS e recursos nativos do React na web. A configuração inicial segue claro/escuro do sistema. As cores são provisórias para desenvolvimento, sem configuração por empresa.

O Genomics Design System permanece independente e não é instalado na H01. Avaliar tokens ou componentes apenas quando adequados e disponíveis. Não tornar Button V1 experimental obrigatório nem modificar o repositório Genomics para atender ao Helix.

## Git e CI

Crie branches de trabalho a partir da `main` atualizada, preservando alterações locais. Use nomes como `chore/<tarefa>`, `feat/<tarefa>`, `fix/<tarefa>` e `docs/<tarefa>`, com commits pequenos e descritivos. Não criar repositórios Git dentro das aplicações.

A H01 permite commits locais revisados em `chore/helix-monorepo-foundation`. Não autoriza push, Pull Request, merge ou publicação. Nenhum remoto foi configurado; a URL deve ser fornecida pelo responsável.

Os workflows mobile e web são independentes, acionados por Pull Requests, pushes na `main` e execução manual. Filtros de caminhos limitam a execução à aplicação afetada. Flutter é fixado em 3.47.7, incluindo seu Dart; Node é lido de `.node-version`. Cada workflow resolve dependências pelo lockfile e executa os controles de qualidade acima. A web também gera o build de produção.

Não há deploy, publicação, CI de backend ou build de loja. A configuração não equivale a uma execução aprovada no GitHub: isso depende de remoto e execução futura.

## Limites da H01

Sem autenticação, backend, banco, Supabase, cadastros, agenda, reservas ou white-label por cliente. A tela inicial existe apenas para validar a fundação. As pendências de produto e tecnologia continuam em [decisoes.md](decisoes.md).

## Registro de validação da H01 — 18/11/2026

Estado inicial confirmado: `main` no commit `58a2c6c`, sem alterações locais, sem remoto e com `apps` vazia. A branch `chore/helix-monorepo-foundation` foi criada a partir dessa `main`, sem reescrever o histórico.

Ambiente utilizado: Windows, Flutter 3.47.7 stable, Dart 3.13.5, Node 24.22.0 e npm 11.19.1. Android com SDK 36.0.0, plataforma instalada android-37.0, build-tools 36.0.0 e JDK 25.0.3 do Android Studio; licenças aceitas. O diagnóstico não identificou dispositivo Android conectado.

| Verificação executada | Resultado |
| --- | --- |
| `flutter doctor -v` | Sem problemas apontados pelo diagnóstico |
| `flutter pub get` e `flutter pub get --enforce-lockfile` | Dependências resolvidas; lockfile validado |
| `dart format lib test` | Formatação aplicada |
| `dart format --output=none --set-exit-if-changed lib test` | Cinco arquivos verificados; nenhuma alteração necessária |
| `flutter analyze` | Nenhum problema encontrado |
| `flutter test` | Dois testes passaram: inicialização/renderização em Light e Dark |
| `flutter build apk --debug` | APK gerado em `apps/mobile/build/app/outputs/flutter-apk/app-debug.apk` |
| `npm.cmd ci` | Instalação reproduzível concluída; auditoria npm informou zero vulnerabilidades naquele momento |
| `npm.cmd run format` e `npm.cmd run format:check` | Formatação aplicada e conferida |
| `npm.cmd run lint` | Sem erros ou avisos |
| `npm.cmd run typecheck` | Aplicação, configuração e testes aprovados em modo estrito |
| `npm.cmd test` | Um teste de renderização passou |
| `npm.cmd run build` | Build de produção gerado em `apps/web/dist` |
| Servidores Vite dev e preview via API local | HTML e entrada React retornaram HTTP 200 no dev; HTML do build retornou HTTP 200 no preview; servidores encerrados |
| Parsing YAML dos dois workflows com Prettier | Sem erros de sintaxe; não representa execução no GitHub |
| `git diff --check` | Sem erros de whitespace |
| Inspeção dos arquivos ignorados | Builds, dependências, caches e caminhos locais fora dos arquivos entregues |

Dependências diretas de runtime: Flutter SDK no mobile; React e React DOM 19.3.1 na web. Ferramentas resolvidas: flutter_lints 6.0.0, Vite 8.3.8, plugin React 6.3.0, TypeScript 6.0.3, ESLint 10.15.0, typescript-eslint 8.73.0, Vitest 5.1.1, Testing Library React 16.3.3/DOM 10.4.2, jsdom 31.0.1 e Prettier 3.10.1. Tipagens, configurações ESLint e plugins de hooks/refresh completam o ferramental de desenvolvimento; consulte `package.json` e o lockfile. Nenhuma biblioteca de negócio, visual ou estado foi adicionada.

O build Android emitiu avisos de acesso nativo no JDK e de ferramentas que entendem versões distintas do XML do SDK. O build terminou com sucesso; não foram alteradas ferramentas globais para eliminar esses avisos.

Limitações e validações pendentes:

- iOS: projeto oficial gerado, sem build executado neste Windows. Exige validação em macOS/Xcode, conforme [a documentação oficial do Flutter](https://docs.flutter.dev/platform-integration/ios/setup).
- Android: APK compilado, sem execução em aparelho/emulador; aparência, escala de texto e acessibilidade ainda exigem inspeção manual.
- Web: teste de renderização em jsdom e respostas HTTP verificados; inspeção visual em navegador, zoom e acessibilidade com tecnologias assistivas ainda pendentes.
- GitHub Actions: configuração preparada e sintaxe YAML verificada; execução remota pendente de URL e autorização para envio ao GitHub.
- Publicação: identificadores, ícones, assinatura e distribuição continuam provisórios. Não houve deploy, publicação, push ou merge.

Próximo passo recomendado: definir as regras mínimas do agendamento e aprovar backend, banco e autenticação antes da primeira entrega funcional. A H01 não resolve essas decisões nem implementa funcionalidades.
