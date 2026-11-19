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

Flutter e React continuam independentes: execute suas ferramentas dentro da aplicação correspondente. O `package.json` privado da raiz instala somente a CLI Supabase e expõe comandos de banco, sem workspaces ou pacotes compartilhados. Registre os lockfiles de cada diretório; não registre caches, caminhos pessoais, builds ou segredos.

Organize novas funcionalidades em `features/<nome>`, com apenas os arquivos necessários. `app` compõe funcionalidades e configura a aplicação; `shared` não importa funcionalidades e só recebe código com uso comum comprovado. Evite importações circulares e acesso a detalhes internos de outra funcionalidade. Não há obrigação de criar subpastas de domínio, apresentação ou infraestrutura.

As regras críticas de negócio pertencem ao backend Supabase/PostgreSQL, cuja fundação começa na H02.1 em `supabase/`. Flutter e React compartilharão contratos, não implementações em Dart/TypeScript. Não criar pacotes comuns antes de existir necessidade. Consulte [o guia do backend](backend-local.md) para configuração, permissões e testes locais.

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

Use nomes como `chore/<tarefa>`, `feat/<tarefa>`, `fix/<tarefa>` e `docs/<tarefa>`, com commits pequenos e descritivos. Não criar repositórios Git dentro das aplicações. As políticas permanentes H-GIT-01 e H-GIT-02 abaixo orientam todas as implementações futuras.

Na H01 original, a autorização se limitava a commits locais revisados em `chore/helix-monorepo-foundation`, sem remoto configurado. A H01.1 autoriza configurar `origin` para `https://github.com/Genomics-Tecnologica/helix.git`, publicar essa branch, abrir PR e verificar a CI, preservando `5edb876` e a `main` local. Não autoriza merge na `main` nem publicação de aplicações ou pacotes.

### H-GIT-01 — Política permanente de Git e ambientes

O GitHub [Genomics-Tecnologica/helix](https://github.com/Genomics-Tecnologica/helix) é a fonte única de verdade do projeto, tanto para o checkout local quanto para os ambientes na nuvem.

1. Antes de qualquer implementação, inspecione alterações locais, branches e worktrees; execute `git fetch origin`, consulte o estado remoto e sincronize a base com `origin/main`. Use avanço simples (`git pull --ff-only origin main`) quando a `main` local for compatível; divergências exigem diagnóstico, sem combinar ou reescrever históricos silenciosamente.
2. Crie uma branch curta por entrega, sempre baseada na versão oficial integrada em `origin/main`.
3. Não inicie entregas dependentes a partir de branches antigas nem de worktrees desatualizados. Trabalho ainda não integrado não é base oficial.
4. Ao concluir, execute as verificações pertinentes, revise o diff e os arquivos staged, faça push da branch e abra Pull Request para `main`. Push e abertura de PR fazem parte desta política e não exigem nova autorização rotineira.
5. Faça merge somente após aprovação dos testes, da CI e da entrega. Integração depende de autorização; não realizar merge automático.
6. Após integração autorizada, sincronize todos os ambientes locais e na nuvem disponíveis com a `main` remota. Registre ambientes indisponíveis ou sem acesso, sem presumir sincronização.
7. Confirme que a entrega está integrada e que não há alterações pendentes antes de excluir branches concluídas do remoto e dos ambientes de trabalho. Nunca exclua a branch padrão nem trabalho não integrado.
8. Inspecione `git worktree list` e o estado de cada worktree antes de remover os obsoletos com `git worktree remove`; não use remoção forçada nem apague pastas para contornar trabalho pendente.
9. Não execute force push, descarte alterações ou reescreva histórico sem autorização explícita. Não substitua remotos sem verificar sua identidade.
10. Não deixe entregas concluídas sem integração: mantenha o PR e a aprovação pendente identificados até a integração autorizada.
11. Registre claramente entregas bloqueadas ou incompletas, com causa, estado preservado e ação necessária para continuar.
12. Não faça merge de trabalho incompleto apenas para encerrar uma branch.

A H01.1 é a conciliação inicial explicitamente autorizada: a `main` remota começou em `631ea8d` (README inicial), enquanto a local começou em `58a2c6c` e recebeu `5edb876`. O fetch confirmou ausência de ancestral comum. A autorização permite um commit de merge de `origin/main` somente na branch H01, mantendo o README completo da entrega e preservando ambos os históricos. Isso não autoriza merge na `main`. Não iniciar outras entregas dependentes antes da integração oficial.

### H-GIT-02 — Conventional Commits 1.0.0

Esta política complementa a H-GIT-01 e mantém o GitHub como fonte única de verdade. Todos os novos commits e títulos de Pull Requests devem seguir [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). A especificação permite omitir o escopo, mas o Helix o exige:

```text
<tipo>(<escopo>): <descrição>
```

Use tipos em minúsculas: `feat` para funcionalidade, `fix` para correção, `docs` para documentação, `refactor` para reorganização sem mudança de comportamento, `test` para testes, `ci` para integração contínua, `build` para build/dependências, `perf` para desempenho, `style` para formatação e `chore` para manutenção. `revert` identifica reversões autorizadas. A descrição e o corpo devem estar em português brasileiro, claros e objetivos; os tipos e marcadores técnicos da convenção não são traduzidos.

Mantenha commits pequenos, coerentes e relacionados a uma única mudança lógica. Se houver mudanças independentes, separe os commits. Não inclua arquivos alheios à entrega.

| Escopo | Uso |
| --- | --- |
| `mobile` | Aplicação Flutter em `apps/mobile` |
| `web` | Aplicação React em `apps/web` |
| `backend` | Configuração, migrações e testes em `supabase` |
| `repo` | Fundação ou configuração que afeta o repositório como um todo |
| `git` | Políticas e fluxo de Git, commits e Pull Requests |
| `ci` | Configuração transversal de GitHub Actions |

Use o escopo da parte afetada: por exemplo, `ci(mobile)` para o workflow Flutter e `docs(git)` para estas políticas. Introduza escopos de módulos quando os módulos existirem, sem antecipar estrutura. Uma mudança transversal pode usar `repo`, preservando a coerência dos escopos existentes.

Exemplos de mensagens e títulos:

```text
docs(git): registra a política H-GIT-02
fix(web): corrige a exibição da tela inicial
test(mobile): verifica a renderização no tema escuro
ci(web): ajusta a verificação de tipos
```

Prefira squash merge após os testes, a CI, a aprovação da entrega e a autorização de integração exigidos pela H-GIT-01. O título do PR deve seguir a convenção; antes de confirmar o squash, confira também a mensagem efetiva do commit final, incluindo os marcadores de incompatibilidade quando necessários. A preferência não altera as configurações do GitHub nem autoriza merge automático.

**Exceção da H01:** sua integração deve usar merge commit, sem squash ou rebase, para preservar o SHA `5edb876` como ancestral da `main`, conforme a decisão anterior. O novo commit de integração deve receber uma mensagem convencional, por exemplo `chore(repo): integra a fundação Flutter e React`. Commits históricos existentes, inclusive mensagens anteriores à H-GIT-02, serão preservados; não reescrever o histórico apenas para padronizar mensagens antigas.

#### Versões e mudanças incompatíveis

Use [SemVer](https://semver.org/spec/v2.0.0.html) para versões publicadas: `MAJOR.MINOR.PATCH`. Em uma API estável, correções compatíveis (`fix`) correspondem a PATCH, funcionalidades compatíveis (`feat`) a MINOR e mudanças incompatíveis a MAJOR. Outros tipos não determinam aumento automático por si só. Na fase `0.y.z`, a API ainda é instável; continue identificando incompatibilidades explicitamente. Não alterar versões ou publicar apenas por atualizar estas políticas.

Marque uma incompatibilidade com `!` antes dos dois-pontos ou com o rodapé literal `BREAKING CHANGE:`, descrevendo o impacto e a migração em português. Se usar corpo ou rodapés, separe-os do título por uma linha em branco. Exemplo ilustrativo de contrato, sem implementar essa alteração:

```text
refactor(repo)!: altera um contrato público

BREAKING CHANGE: o contrato anterior deixa de ser aceito; os consumidores devem migrar para o novo formato documentado.
```

#### Recomendações e automação

Siga as recomendações oficiais de Dart/Flutter, React, TypeScript e das ferramentas já adotadas, utilizando seus analisadores e formatadores. Não introduza regras de lint ou ferramentas adicionais sem benefício comprovado.

A validação automática foi considerada: uma integração leve com GitHub Actions poderá conferir títulos de PR também quando editados e mensagens de novos commits. Deve respeitar o marco de adoção da H-GIT-02, sem rejeitar o histórico legado ou exigir sua reescrita. A revisão humana continua necessária para avaliar clareza, português e coerência da mudança.

Esta entrega registra a política e mantém a conferência manual; não instala commitlint, hooks locais ou novas dependências, nem adiciona workflows. A automação permanece uma melhoria a avaliar conforme o benefício real, preferindo o ambiente já disponível no GitHub Actions.

### Workflows de qualidade

Os workflows mobile e web são independentes, acionados por Pull Requests, pushes na `main` e execução manual. Filtros de caminhos limitam a execução à aplicação afetada. Flutter é fixado em 3.47.7, incluindo seu Dart; Node é lido de `.node-version`. Cada workflow resolve dependências pelo lockfile e executa os controles de qualidade acima. A web também gera o build de produção.

O workflow `database.yml` usa o Node de `.node-version` e `npm ci` na raiz para a CLI Supabase fixada. Inicia Supabase no Docker do runner, reinicializa o banco pelas migrações, executa lint e testes pgTAP e encerra o ambiente. Não configura deploy nem migrações para projetos remotos. A H02.1 não altera as aplicações.

Não há deploy, publicação ou build de loja nesses workflows. A configuração não equivale a uma execução aprovada no GitHub: consulte os runs do PR e confira o SHA verificado antes de integrar.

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

## H03.1 — Configuração visual

Consulte [temas.md](temas.md) para contrato de marca, configuração local, aplicação Light/Dark, contraste e limitações. A configuração por marca desta entrega é exclusivamente local e substitui a ausência de configuração descrita historicamente na H01.

## H04.2 — Acesso administrativo

Configuração Vite/Supabase, provisionamento descartável de contas, recuperação de senha e limites de sessão estão em [acesso-administrativo.md](acesso-administrativo.md). A raiz web agora oferece acesso administrativo; `/theme-demo` preserva a demonstração técnica H03.1.
