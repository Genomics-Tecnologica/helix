# H03.1 — Temas e identidade local

A identidade pertence ao Helix. O contrato mínimo contém `id` técnico, `displayName`, `primary` e `secondary` opcional. No React as cores são strings hexadecimais opacas `#RRGGBB`; no Flutter são `Color` opacas. Não há resolução de empresas, cadastro, persistência ou distribuição por marca.

Altere `demoBrand` em `apps/mobile/lib/app/theme/brand.dart` e `apps/web/src/app/theme/brand.ts`. Os valores atuais (`helix-demo`, Helix, `#3455db`) são provisórios. Omitir `secondary` reutiliza a principal nos papéis complementares, sem exigir outra identidade.

Flutter compõe `ThemeData` e `ColorScheme` Material 3 em `app/theme/app_theme.dart`. `fromSeed` fornece os papéis iniciais e semântica de erro, mas altera a cor semente e colore superfícies. Por isso sobrescrevemos primary e secondary com os valores exatos da marca, seus conteúdos com branco/preto e superfícies com valores neutros. Os controles existentes consomem o tema; não existe gerador próprio de paletas. O botão tonal demonstra o container neutro complementar.

React preserva as cores de ação e calcula somente seu conteúdo em `app/theme/brand.ts`; CSS custom properties semânticas centralizam fundos, superfícies, textos, bordas e erro em `index.css`. `prefers-color-scheme` atende ao sistema sem listeners JavaScript. O seletor modifica `data-appearance` e `color-scheme`, incluindo os controles nativos. A cor de erro está preparada; não foram inventados estados de negócio.

As duas aplicações começam em Sistema. A escolha manual vive no estado da raiz durante a sessão; renderizações não reinicializam essa escolha. Reabrir/recarregar retorna ao sistema. Não há navegação nesta demonstração. Não há persistência adicionada.

## Contraste e limites

As cores pertencem ao cliente: `primary` e `secondary` são preservadas exatamente em Light e Dark, independentemente do contraste contra a superfície. Não há substituição, clareamento ou ajuste automático da marca. Sem secundária, seu papel recebe a principal exata. O contrato continua limitado a cores opacas (React: `#RRGGBB`, Flutter: `Color` opaca); entradas inválidas/transparências não recebem correção automática nem garantia de acessibilidade.

Conteúdo branco ou preto é selecionado por contraste para atingir pelo menos 4,5:1 sobre preenchimentos opacos. Para delimitar ações cujo preenchimento se confunde com a superfície, os botões usam borda neutra. O botão tonal Flutter mantém container e texto neutros. No campo Flutter, label flutuante, foco, cursor e seleção usam composição neutra; checkbox web usa accent-color neutra. Essas escolhas pertencem ao controle e não modificam os valores da marca ou seus papéis.

Preservar uma cor não torna qualquer uso acessível. Não se deve aplicar primary/secondary arbitrariamente como texto, foco ou contorno sobre fundos neutros. Controles futuros devem escolher composição adequada ao uso (por exemplo, conteúdo e borda neutros), sem alterar a identidade. Estados interativos nativos podem ter overlays próprios; a preservação refere-se aos valores configurados e papéis, não a cada pixel durante interação. Não há gerador de paletas ou validador completo de marca.

Foco web usa contorno neutro de 3px, separado do controle. Flutter preserva escala nativa, rolagem e quebra dos botões. Valores neutros e decisões de aplicação podem evoluir; não representam paleta definitiva ou fundamentos de tipografia/geometria. Sem dependências novas ou vínculo com Genomics Design System.

Testes cobrem preferência inicial, alternância, marca, ausência de secundária e contraste de ações. Testes de widgets incluem escala 2x. Isso não substitui inspeção em aparelhos, leitores de tela, teclado, zoom e avaliação completa de acessibilidade.

## Evidências da entrega (19/11/2026)

- Flutter 3.47.7 / Dart 3.13.5: lockfile respeitado, formatação dos sete arquivos conferida, `flutter analyze` sem problemas e cinco testes aprovados (incluindo os dois existentes).
- React: Prettier, ESLint, TypeScript, quatro testes Vitest e build Vite aprovados. Nenhuma dependência adicionada; lockfiles preservados.
- Chromium: inspeção visual Light/Dark em 1000×850, controles nativos e superfícies neutras; capturas disponíveis na sessão em `/tmp/helix-web-light.png` e `/tmp/helix-web-dark.png`. Registro visual anterior à correção de preservação integral; essas capturas não comprovam o comportamento revisado.
- Build Android tentado com `flutter build apk --debug`, bloqueado por ausência do Android SDK. Sem aparelho/emulador, inspeção visual mobile ou build iOS; não foi adicionado alvo web ao Flutter para contornar isso.
- Não equivale a avaliação completa de acessibilidade. Leitores de tela, dispositivos reais e avaliação manual ampliada continuam pendentes. Sem deploy, publicação ou merge.

## Ajuste aprovado — preservação integral (19/11/2026)

Substitui a regra anterior de alternativa neutra por baixo contraste. Testes agora exigem igualdade exata de primary/secondary em ambos os modos, inclusive para branco, preto, amarelo e a principal provisória. Mantém-se a seleção de conteúdo branco/preto e a ausência de dependências novas. Avaliação completa de acessibilidade e validação visual mobile continuam pendentes.

Validação do ajuste: formatação Flutter conferida, analyze sem problemas e cinco testes aprovados. React: formatação, ESLint, TypeScript, cinco testes e build aprovados. Chromium: Light/Dark recapturados na sessão, principal azul preservada no Dark com borda neutra; preferência do sistema, seleção manual, foco e largura 320px reconferidos. Sem validação visual mobile nem avaliação completa de acessibilidade.
