# Produto

Helix é o codinome do produto da Genomics. A proposta é uma solução de agendamento white-label, inicialmente voltada a barbearias, com possibilidade futura de atender outros segmentos.

## Visão

A visão inclui app Android/iOS, experiências para clientes e funcionários, painel web de gestão e loja virtual. Cada cliente terá sua identidade visual e versões próprias do app.

IA faz parte da visão, mas os primeiros casos de uso estão pendentes.

## Contexto de desenvolvimento

O desenvolvimento é feito por uma pessoa, priorizando baixo custo e baixa manutenção.

## Escopo a definir

A visão de produto não significa que todos esses recursos fazem parte da primeira versão. O escopo inicial ainda será definido, e as regras detalhadas de negócio ainda não foram especificadas.

As decisões técnicas confirmadas e as pendências estão em [decisoes.md](decisoes.md).

## Direção da retomada e limite da H01

A direção atual é uma plataforma modular para pequenos negócios, começando por agendamento: Flutter para gestão e operação, painel React para gestão complementar e página pública de agendamento acessível por link. Painel e página pública compartilharão uma aplicação React, com layouts e acessos distintos quando implementados.

Serviços, profissionais, agendas e reservas deverão consumir as mesmas regras de negócio no backend, com isolamento entre empresas e prevenção de reservas conflitantes desde o início. Não haverá compartilhamento da implementação dessas regras entre Dart e TypeScript.

A H01 entrega apenas a fundação técnica. Não implementa módulos, autenticação, backend, agendamento ou white-label por cliente. White-label será configurado no Helix; o formato de distribuição de apps por marca continua pendente. A visão de versões próprias por cliente acima não define, por si só, a estratégia de publicação.

O Genomics Design System permanece em repositório independente. Seus recursos poderão ser usados quando adequados e disponíveis, sem dependência obrigatória do Button V1 experimental.

## Direção de produto e experiência — aprovada em 19/11/2026

### Produto único e white-label

Helix é um produto único para múltiplas marcas, com funcionalidades e evolução compartilhadas. A personalização por cliente se concentra na identidade da marca (como nome, logotipo, ícone e cores); não haverá versões funcionais exclusivas por contrato. A visão comercial é disponibilizar um aplicativo identificado com cada marca, com estratégia técnica de distribuição e publicação nas lojas ainda pendente de definição e validação.

Barbearias de todos os portes são o mercado inicial pretendido, de autônomos a redes. Um mesmo proprietário poderá administrar múltiplas marcas por um acesso unificado, mantendo informações e operações segregadas por empresa. Isso representa uma direção de produto e não significa que todos os recursos de rede estejam aprovados para a primeira versão.

### Contextos de uso

- **Consumidor:** experiência principal no aplicativo da barbearia; agendar, acompanhar atendimentos e, conforme evolução, explorar produtos, ofertas e benefícios.
- **Profissional:** agenda, disponibilidade e atividades de atendimento, respeitando permissões.
- **Proprietário e gestão:** administração de marcas, unidades, equipe, serviços e operação, conforme escopo que ainda será priorizado.

O link público é um canal complementar de agendamento, divulgado pela barbearia ou pelo profissional quando desejarem, com possibilidade de agendar sem criar conta. Pode promover o aplicativo da própria marca por chamadas contextuais, sem impedir a conclusão da reserva pelo link. Os dois canais deverão operar sobre as mesmas regras e disponibilidade.

### Seis princípios aprovados de experiência

A experiência desejada toma Uber e Nubank como referências de fluidez e clareza, sem reproduzir suas interfaces. Os princípios se aplicam a consumidor, profissional e proprietário:

1. **Clareza imediata:** a ação prioritária e o estado relevante devem ser facilmente identificados.
2. **Menor esforço possível:** reduzir campos, etapas e confirmações desnecessários; reaproveitar informações com segurança.
3. **Complexidade progressiva:** revelar recursos avançados quando pertinentes, sem sobrecarregar a interação principal.
4. **Resposta rápida e previsível:** feedback oportuno, estados de carregamento claros, comportamento estável e continuidade das tarefas.
5. **Consistência entre experiências:** padrões de linguagem, interação e componentes coerentes entre os contextos e as marcas, adequados a cada público.
6. **Confiança e controle:** comunicar resultados e consequências, prevenir erros, proteger dados e oferecer controle sobre as ações.

Esses princípios serão utilizados como critérios de avaliação nas especificações, protótipos, testes e revisões futuras. Metas quantitativas de desempenho e usabilidade serão definidas com jornadas e evidências, sem números arbitrários nesta etapa.

### Direção conceitual da Home do consumidor

O aplicativo próprio da barbearia é a experiência completa e prioritária. A Home tem **agendamento como ação principal e imediatamente visível**, podendo apresentar o próximo atendimento e seções de serviços, produtos, promoções, vantagens e publicidade de parceiros.

Aprovou-se uma composição de **seções padronizadas e automáticas**, com hierarquia determinada pelo Helix e conteúdo fornecido pela barbearia. Conteúdos comerciais podem ser integrados à Home em seções próprias; seções sem conteúdo não devem ocupar espaço vazio. A barbearia não precisa de um editor livre de layout. Ações essenciais permanecem prioritárias, inclusive diante de campanhas e publicidade.

A publicidade de parceiros e o comércio são oportunidades de produto em exploração, não funcionalidades aprovadas para o lançamento. As formas de comercialização, limites, métricas e moderação permanecem pendentes.

### Linguagem visual conceitual

Aprovou-se uma base neutra com **modos Light e Dark**, com cor principal e possíveis cores de apoio provenientes da identidade de cada marca. O Helix preserva estrutura, hierarquia, acessibilidade e semântica dos estados. As cores devem ser aplicadas com contraste adequado; imagens de produtos e campanhas não determinam as cores funcionais.

A direção estética inicial é minimalista: tipografia clara, superfícies com poucos níveis, geometria controlada, hierarquia evidente e conteúdo modular. Existe uma exploração independente em HTML da Home do consumidor; ela é uma referência conceitual, não interface aprovada para produção nem implementação integrada ao repositório.

### Limites desta definição

Estas diretrizes não aprovam a arquitetura de navegação final, fluxos detalhados, obrigatoriedade de dados de cadastro, MVP, monetização, componentes específicos ou desenvolvimento da Home. O cadastro do aplicativo poderá usar e-mail e senha, Google e Apple; exigências adicionais de perfil permanecem pendentes e devem priorizar baixa fricção sem comprometer segurança.

**Próxima etapa de produto:** mapa macro de capacidades para os três contextos, distinguindo visão futura, capacidades essenciais e escopo do MVP antes de especificar jornadas e iniciar funcionalidades.
