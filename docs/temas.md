# H03.1 — Temas e identidade local

A identidade pertence ao Helix. O contrato mínimo contém `id` técnico, `displayName`, `primary` e `secondary` opcional. No React as cores são strings hexadecimais opacas `#RRGGBB`; no Flutter são `Color` opacas. Não há resolução de empresas, cadastro, persistência ou distribuição por marca.

Altere `demoBrand` em `apps/mobile/lib/app/theme/brand.dart` e `apps/web/src/app/theme/brand.ts`. Os valores atuais (`helix-demo`, Helix, `#3455db`) são provisórios. Omitir `secondary` reutiliza a principal nos papéis complementares, sem exigir outra identidade.

Flutter compõe `ThemeData` e `ColorScheme` Material 3 em `app/theme/app_theme.dart`. `fromSeed` fornece os papéis iniciais e semântica de erro, mas altera a cor semente e colore superfícies. Por isso sobrescrevemos ações, conteúdos e superfícies com valores neutros. Os controles existentes consomem o tema; não existe gerador próprio de paletas. O botão tonal demonstra o container neutro complementar.

React calcula somente as cores de ação e seu conteúdo em `app/theme/brand.ts`; CSS custom properties semânticas centralizam fundos, superfícies, textos, bordas e erro em `index.css`. `prefers-color-scheme` atende ao sistema sem listeners JavaScript. O seletor modifica `data-appearance` e `color-scheme`, incluindo os controles nativos. A cor de erro está preparada; não foram inventados estados de negócio.

As duas aplicações começam em Sistema. A escolha manual vive no estado da raiz durante a sessão; renderizações não reinicializam essa escolha. Reabrir/recarregar retorna ao sistema. Não há navegação nesta demonstração. Não há persistência adicionada.

## Contraste e limites

A cor exata de ação é usada quando opaca e com contraste mínimo 3:1 sobre a superfície neutra. Caso contrário usamos texto neutro do modo como ação segura. O conteúdo branco ou preto é escolhido para pelo menos 4,5:1. Na web, valores fora de `#RRGGBB` também recebem a alternativa segura; no Flutter cores transparentes recebem a alternativa. A estratégia não valida uma identidade inteira nem garante qualquer combinação arbitrária. Containers são neutros com texto neutro; não se usa a cor original como texto sobre fundos arbitrários.

Foco web usa contorno neutro de 3px, separado do controle. Flutter preserva escala nativa, rolagem e quebra dos botões. Valores neutros e decisões de aplicação podem evoluir; não representam paleta definitiva ou fundamentos de tipografia/geometria. Sem dependências novas ou vínculo com Genomics Design System.

Testes cobrem preferência inicial, alternância, marca, ausência de secundária e contraste de ações. Testes de widgets incluem escala 2x. Isso não substitui inspeção em aparelhos, leitores de tela, teclado, zoom e avaliação completa de acessibilidade.

## Evidências da entrega (19/11/2026)

- Flutter 3.47.7 / Dart 3.13.5: lockfile respeitado, formatação dos sete arquivos conferida, `flutter analyze` sem problemas e cinco testes aprovados (incluindo os dois existentes).
- React: Prettier, ESLint, TypeScript, quatro testes Vitest e build Vite aprovados. Nenhuma dependência adicionada; lockfiles preservados.
- Chromium: inspeção visual Light/Dark em 1000×850, controles nativos e superfícies neutras; capturas disponíveis na sessão em `/tmp/helix-web-light.png` e `/tmp/helix-web-dark.png`. A principal provisória recebe alternativa neutra no Dark, conforme regra de contraste.
- Build Android tentado com `flutter build apk --debug`, bloqueado por ausência do Android SDK. Sem aparelho/emulador, inspeção visual mobile ou build iOS; não foi adicionado alvo web ao Flutter para contornar isso.
- Não equivale a avaliação completa de acessibilidade. Leitores de tela, dispositivos reais e avaliação manual ampliada continuam pendentes. Sem deploy, publicação ou merge.
