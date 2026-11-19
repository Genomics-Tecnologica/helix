# Diretrizes para trabalhar no Helix

- Consulte [docs/produto.md](docs/produto.md) e [docs/decisoes.md](docs/decisoes.md) para entender o projeto.
- O responsável é um Product Designer desenvolvendo sozinho e aprendendo programação. Explique decisões técnicas de forma clara.
- Priorize simplicidade operacional, baixo custo, poucas dependências e facilidade de manutenção.
- Preserve as decisões existentes. Priorize recursos nativos e temas (Native First / Theme First) antes de criar componentes ou adicionar bibliotecas.
- Antes de criar uma solução, procure padrões e recursos existentes.
- Implemente em pequenas entregas verificáveis, dentro do pedido.
- Organize por funcionalidades: `app` compõe a aplicação, `features` contém funcionalidades e `shared` recebe apenas reutilização comprovada. Não crie camadas vazias, factories genéricas ou abstrações sem justificativa; evite dependências circulares.
- Trabalhe autonomamente nas alterações locais necessárias à tarefa. Consulte o responsável quando faltar uma decisão que altere significativamente escopo, custo ou comportamento do produto.
- Não transforme propostas ou dúvidas em decisões aprovadas.
- Centralize variações de marca em configurações e temas. Reutilize componentes e tokens quando existirem.
- Considere carregamento, vazio, erro, sucesso e acessibilidade quando forem pertinentes à interface.
- Execute as verificações adequadas à alteração. Informe o que foi executado, o resultado e o que ainda exige validação manual. Nunca declare um teste como aprovado sem executá-lo.
- Testes são obrigatórios para comportamento criado ou alterado. Execute os comandos de qualidade descritos em [docs/desenvolvimento.md](docs/desenvolvimento.md) para as aplicações afetadas.
- Preserve alterações existentes e não registre segredos no Git.
- Siga a política H-GIT-01 abaixo para branches, sincronização e integração, preservando trabalho local. Publicação de aplicações ou pacotes continua dependendo de autorização específica.
- Mantenha regras críticas no futuro backend; Flutter e React consomem os mesmos contratos, sem duplicar sua implementação. O Genomics é independente e seu Button V1 experimental não é obrigatório.
- Publicações, alterações de produção e ações destrutivas exigem autorização específica, caso ainda não tenham sido autorizadas.
- Registre em docs/decisoes.md as decisões aprovadas que afetem trabalhos futuros.

## H-GIT-01 — Git e ambientes

- O GitHub [Genomics-Tecnologica/helix](https://github.com/Genomics-Tecnologica/helix) é a fonte única de verdade. Antes de implementar, consulte o remoto com `git fetch origin`, confira o estado local e sincronize a base com `origin/main` sem descartar alterações.
- Crie uma branch curta por entrega a partir da versão oficial integrada em `origin/main`. Não inicie entregas dependentes em branches antigas ou worktrees desatualizados.
- Ao concluir, execute as verificações, faça push da branch e abra PR para `main`. Essa rotina está autorizada pela política; não inclui merge automático, deploy ou publicação de aplicações/pacotes.
- Faça merge somente após aprovação dos testes, da CI e da entrega, com autorização de integração. Não integre trabalho incompleto para encerrar uma branch; registre claramente entregas bloqueadas ou incompletas.
- Após integração autorizada, sincronize os ambientes locais e na nuvem disponíveis com `origin/main`. Confirme a integração e a ausência de alterações pendentes antes de excluir branches concluídas do remoto e dos ambientes ou remover worktrees obsoletos com segurança.
- Não deixe entregas concluídas sem integração: mantenha explícito o PR e qualquer aprovação pendente. Nunca faça force push, descarte alterações ou reescreva histórico sem autorização explícita.
- Na H01.1, preserve o commit `5edb876` e a `main` local. A conciliação dos históricos independentes foi autorizada somente na branch `chore/helix-monorepo-foundation`, mantendo o README completo da H01; merge na `main` continua pendente de aprovação.
