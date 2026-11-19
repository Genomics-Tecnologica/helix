# Backend local — H02.1

Supabase Auth fornece identidade; PostgreSQL armazena empresas e vínculos. Não há interfaces de login, convites, cadastro público ou agendamento, projeto Supabase hospedado, deploy ou migração remota.

## Pré-requisitos e preparação do Windows

Use Node 24.22.0, npm 11.19.1 e Docker com containers Linux. `npm.cmd ci` na raiz instala Supabase CLI **3.2.0** fixada no manifesto privado e lockfile. Não há instalação global, workspace npm ou pacote compartilhado. As aplicações mantêm suas instalações independentes.

Diagnóstico deste Windows: Docker não foi encontrado; WSL informa que não está instalado. Há hipervisor ativo, mas a sessão não é administradora. A CLI foi instalada e sua inicialização falhou por ausência de Docker/Podman. O responsável solicitou preparar também a instalação local; os passos abaixo exigem elevação/interação. Nenhuma reinicialização foi executada.

1. Salve o trabalho. Em PowerShell **como administrador**, execute `wsl --install`, conforme [a Microsoft](https://learn.microsoft.com/en-us/windows/wsl/install). Conclua a reinicialização e a configuração inicial da distribuição quando solicitadas.
2. Confira `wsl --version` e `wsl --list --verbose`. Use WSL 2 compatível com a versão do Docker.
3. Instale e inicie Docker Desktop pelo [instalador oficial](https://docs.docker.com/desktop/setup/install/windows-install/), com backend WSL 2 e containers Linux. Revise os termos aplicáveis; esta tarefa não contrata assinatura nem aceita termos em nome do responsável.
4. Em novo terminal, `docker version` deve mostrar cliente **e servidor**; `docker info --format '{{.OSType}}'` deve retornar `linux`.
5. Execute os comandos abaixo. Ter somente o executável Docker não comprova engine disponível.

## Iniciar, reinicializar e testar

Na raiz:

```powershell
npm.cmd ci
npm.cmd run db:start
npm.cmd run db:reset
npm.cmd run db:lint
npm.cmd run db:test
```

A CLI 3.2.0 usa alvo local por padrão. Não passe `--remote`, não execute `supabase link` e não configure credenciais hospedadas nesta entrega. API: `http://127.0.0.1:54321`; PostgreSQL: porta `54322`. PostgreSQL major **17** está fixado no config; as imagens compatíveis são resolvidas pela CLI fixada.

`db:reset` recria os dados **locais** do projeto pelas migrações: use somente no banco descartável. Não há seed de contas/senhas. `db:lint` verifica `public` e `helix_admin`, falhando em warnings. `db:test` executa `supabase/tests/database`; as fixtures são revertidas por transação. `npm.cmd run db:stop` encerra o ambiente, sem solicitar exclusão de backups/volumes. Qualquer limpeza adicional exige avaliar a CLI e preservar dados necessários.

Configuração mínima: banco, Auth, API e gateway. Studio, Realtime, Storage, SMTP local, Edge Runtime e Analytics desativados; cadastro público e login anônimo desativados. A CLI pode mostrar credenciais locais ao iniciar: não copie a saída para commits, documentos, PRs ou logs compartilhados. Nenhum segredo é versionado.

## Modelo e permissões

| Objeto | Contrato |
| --- | --- |
| `auth.users` | Identidades Supabase Auth; sem tabela duplicada |
| `public.businesses` | UUID, nome obrigatório não vazio e data de criação |
| `public.memberships` | PK `(business_id, user_id)`, FKs para empresa/identidade, papel owner/member e data |
| `helix_admin.create_business(text, uuid)` | Cria empresa e owner atomicamente, por administração SQL local |

`owner` representa o responsável; `member`, a participação. Ambos têm apenas leitura autorizada pelo cliente; gestão de equipe fica fora do escopo.

- `authenticated`: SELECT das próprias memberships (`user_id = auth.uid()`) e empresas vinculadas. Nem o responsável lista colegas nesta etapa.
- `anon` e `service_role`: sem grants nas duas tabelas. Service role não administra esses dados nesta entrega; a administração de identidades do Auth é separada.
- Escritas por cliente: sem grants e sem políticas INSERT/UPDATE/DELETE. Os testes concedem DML temporariamente em uma transação para conferir a proteção RLS independentemente dos grants.
- UUIDs de empresa em filtros ou metadados não concedem acesso. A identidade vem do JWT validado pelo Auth; os vínculos persistidos determinam a autorização.
- Apenas `public` é exposto na API; exposição automática de novas tabelas desativada. `helix_admin` não é exposto, sem USAGE/EXECUTE para papéis de API. Função SECURITY INVOKER, search_path vazio, sem elevação de privilégios.

A PK impede duplicação empresa/usuário; FKs impedem vínculos inexistentes. Exclusões administrativas da empresa ou identidade removem vínculos associados. Proteção do último responsável e transferência de titularidade não foram implementadas; esses fluxos continuam administrativos e precisam de definição antes do acesso pelo produto.

## Administração local

Crie identidades pelo Supabase Auth Admin API local; não insira manualmente em `auth.users` fora das fixtures descartáveis. Obtenha credenciais somente no ambiente local, sem versioná-las. Consulte [o contrato oficial de criação administrativa de usuários](https://supabase.com/docs/reference/javascript/auth-admin-createuser); não há cliente ou interface administrativa no Helix nesta etapa.

Abra SQL no banco local pelo cliente do container:

```powershell
docker exec -it supabase_db_helix psql -U postgres -d postgres
```

Use o UUID de uma identidade existente (substitua os valores ilustrativos):

```sql
select helix_admin.create_business('Nome do estabelecimento', '<UUID do usuário Auth>'::uuid);
```

Se o vínculo falhar, a empresa também não é criada. Participações adicionais podem ser inseridas pela administração local, sem expor a operação ao cliente:

```sql
insert into public.memberships (business_id, user_id, role)
values ('<UUID da empresa>'::uuid, '<UUID do usuário Auth>'::uuid, 'member');
```

A conexão `postgres` é administrativa e ignora RLS por definição; não a use em aplicativos nem para afirmar isolamento de clientes. Consulte [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) e [funções](https://supabase.com/docs/guides/database/functions) na documentação oficial.

## Evidências e limites

Os testes pgTAP usam identidades fictícias sem credenciais, `SET LOCAL ROLE` e claims distintos. Confirmam `current_user`, `auth.uid()` e ausência de superuser/BYPASSRLS. Fixtures e testes de integridade são administrativos; leituras e ataques rodam como `authenticated` ou `anon`.

Cobertura: usuários A, B, AB, sem vínculo, sem identidade e anônimo; leituras cruzadas, vínculos privilegiados, elevação de papel, adulteração de UUIDs/metadados, bootstrap proibido, unicidade, FKs, papéis inválidos, cascatas e atomicidade. Os registros e papéis devem permanecer intactos após os ataques.

Os testes simulam claims recebidos pelo PostgreSQL após validação do JWT. Não validam criptografia JWT, telas de login ou fluxo HTTP completo. Não há integração Flutter/React nesta etapa.

O workflow `database.yml` inicia Supabase no Docker do runner GitHub e reinicializa um banco **local ao runner** por migrações. Isso permite testar PostgreSQL/Supabase real sem projeto contratado; não equivale a executar o banco neste Windows. Resultados e SHA devem ser conferidos no PR: workflow configurado não significa teste aprovado.

### Execução comprovada

O [run 44447035582](https://github.com/Genomics-Tecnologica/helix/actions/runs/44447035582), referente ao commit `d6266f0`, concluiu todos os passos com sucesso:

| Etapa | Evidência |
| --- | --- |
| Instalação | `npm ci` concluído |
| Supabase local ao runner | Containers iniciados com sucesso |
| Banco limpo | `db:reset` reaplicou `20261119030000_tenant_foundation.sql` |
| Análise | `db:lint`: `No schema errors found` |
| Isolamento e integridade | `db:test`: dois arquivos, **86 testes**, `Result: PASS` |
| Encerramento | `db:stop` concluído |

As 86 asserções incluem verificações de identidade/role, leituras permitidas e proibidas, ataques de escrita/elevação e integridade; o número não é uma alegação de 86 fluxos de produto. O log confirma execução, não apenas existência da suíte. Alterações posteriores devem consultar a CI do próprio SHA no [PR #2](https://github.com/Genomics-Tecnologica/helix/pull/2).

Neste Windows, `npm ci` e CLI 3.2.0 foram validados; `db:start` retornou `DockerLifecycleInspectError` por falta de Docker/Podman. Reset, lint e testes de banco **não foram executados neste host**. A preparação Docker/WSL está documentada, mas instalação e validação local permanecem pendentes de elevação/interação do responsável.

Produção permanece pendente: projetos, segredos, URLs, backups, e-mail, permissões operacionais e publicação precisam de configuração e validação próprias. Não reutilize credenciais locais em produção.

## H04.1 — Dados operacionais

| Tabela | Contrato |
| --- | --- |
| `units` | UUID, empresa, nome, ativa, inicial (`is_default`), criação |
| `services` | UUID, empresa, nome, descrição opcional, ativo, criação |
| `professionals` | UUID, empresa, nome de exibição, ativo, criação; sem conta Auth obrigatória |
| `unit_services` | PK empresa/unidade/serviço; preço inteiro em centavos BRL, duração inteira positiva em minutos, ativo |
| `professional_units` | PK empresa/profissional/unidade; ativo |
| `professional_unit_services` | PK empresa/profissional/unidade/serviço; ativo |

Catálogo pertence à empresa; preço e duração pertencem à oferta de cada unidade. Um profissional pode atuar em várias unidades da mesma empresa. FKs compostas incluem empresa em todas as referências; a execução exige tanto vínculo profissional/unidade quanto oferta unidade/serviço, mesmo sob administração que ignore RLS. Não há limite de unidades.

`helix_admin.create_business(text, uuid)` mantém assinatura, retorno UUID, SECURITY INVOKER e privilégios restritos. Agora inclui `Unidade principal` na mesma transação que empresa e owner. O backfill cria a inicial onde não existe `is_default`, preserva unidades existentes e usa índice único parcial e ON CONFLICT para não duplicar. Não há garantia de inicial em INSERT administrativo direto em businesses após a migração: o caminho suportado é a função. A menor correção é usar a função nesses scripts; não foi criado trigger de bootstrap para caminhos não utilizados. O índice garante no máximo uma inicial, não obriga manter uma inicial ativa nem impede sua alteração administrativa. Na API, UPDATE de units se limita a name/is_active, preservando is_default.

Leitura operacional: qualquer membership persistida permite SELECT da empresa, inclusive dados inativos e associações. Escrita: INSERT/UPDATE somente com membership owner, em políticas distintas de leitura; member não escreve. DELETE/TRUNCATE não são concedidos e não há política de exclusão. Anon e service_role não recebem grants operacionais. Empresas, memberships e helix_admin mantêm as restrições da H02.1; ser owner não permite gerenciar memberships.

Todas as relações usam NO ACTION, sem exclusão em cascata operacional. Desative via `is_active`; vínculos também podem ser desativados. Dados inativos continuam consultáveis; propagação de desativação e elegibilidade serão aplicadas na futura consulta de disponibilidade, não nesta entrega. Não há motor de horários/reservas.

Um trigger mínimo SECURITY INVOKER em cada tabela impede alteração de business_id, inclusive por administração, comparando OLD e NEW. CHECK/FK não conseguem expressar imutabilidade temporal. Validações de relacionamento continuam em constraints; não há SECURITY DEFINER. IDs de referências ainda podem ser corrigidos dentro da mesma empresa, respeitando FKs; histórico de reservas ainda não existe.

### Evidências da H04.1 — 19/11/2026

Neste ambiente Linux, Docker e PostgreSQL 17.12 estão disponíveis. A stack completa falhou no health check do Auth. Para validar SQL localmente, foi usado `supabase start -x gotrue,postgrest,kong`, sem modificar config ou introduzir infraestrutura. Isso não valida HTTP/JWT nem o serviço Auth.

Com o PostgreSQL descartável saudável: `npm run db:reset` reaplicou integralmente as duas migrações; `npm run db:lint` verificou public/helix_admin sem erros; `npm run db:test` aprovou **376 asserções em três arquivos** (86 anteriores e 290 novas). As únicas mudanças na suíte original são a limpeza administrativa explícita das unidades antes de excluir a empresa; nenhuma asserção foi removida. As fixtures e os ataques são revertidos por transação. A primeira CI identificou sintaxe inválida em uma CTE do teste novo, corrigida antes desse resultado local. O resultado da CI do SHA final deve ser consultado no PR.

## H04.2 — Cliente administrativo

O acesso React e o provisionamento de teste são descritos em [acesso-administrativo.md](acesso-administrativo.md). Esta etapa habilita somente a captura local de e-mails e um redirect explícito de recuperação; mantém signup desativado e todas as migrações, grants e políticas existentes. Nenhuma configuração de produção foi alterada.
