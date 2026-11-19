# Helix Web

Uma aplicação React + TypeScript + Vite para receber futuramente painel e agendamento público. A H01 contém somente a tela de fundação, sem rotas ou autenticação.

Use Node 24.22.0 e npm 11.19.1. A partir desta pasta:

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

`npm.cmd run format` aplica Prettier; `npm.cmd run test:watch` acompanha os testes. `npm.cmd run preview` serve o build local, sem publicar.

Em shells sem o bloqueio de `npm.ps1`, use `npm`. Consulte [o guia de desenvolvimento](../../docs/desenvolvimento.md) e [as decisões](../../docs/decisoes.md).
