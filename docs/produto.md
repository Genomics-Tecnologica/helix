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
