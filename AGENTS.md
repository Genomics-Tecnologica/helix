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
- Trabalhe em branch específica a partir da `main`, preservando trabalho local. Não faça merge, push ou publicação automaticamente; commits locais dependem da autorização da tarefa.
- Mantenha regras críticas no futuro backend; Flutter e React consomem os mesmos contratos, sem duplicar sua implementação. O Genomics é independente e seu Button V1 experimental não é obrigatório.
- Publicações, alterações de produção e ações destrutivas exigem autorização específica, caso ainda não tenham sido autorizadas.
- Registre em docs/decisoes.md as decisões aprovadas que afetem trabalhos futuros.
