begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

insert into auth.users (id, email) values
  ('10000000-0000-0000-0000-000000000001', 'a@example.invalid'),
  ('10000000-0000-0000-0000-000000000002', 'b@example.invalid'),
  ('10000000-0000-0000-0000-000000000003', 'ab@example.invalid'),
  ('10000000-0000-0000-0000-000000000004', 'none@example.invalid'),
  ('10000000-0000-0000-0000-000000000005', 'colleague@example.invalid');
insert into public.businesses (id, name) values
  ('20000000-0000-0000-0000-000000000001', 'Empresa A'),
  ('20000000-0000-0000-0000-000000000002', 'Empresa B');
insert into public.memberships (business_id, user_id, role) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'owner'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'owner'),
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', 'member'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 'member'),
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', 'member');

-- As fixtures são administrativas; TODAS as verificações de acesso abaixo
-- rodam como authenticated/anon, sem superuser ou BYPASSRLS.
set local role authenticated;
set local request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000001","role":"authenticated"}';
select is(current_user::text, 'authenticated', 'Leitura executada como authenticated');
select ok(not (select rolsuper or rolbypassrls from pg_roles where rolname = current_user), 'Usuário de teste não ignora RLS');
select is(auth.uid(), '10000000-0000-0000-0000-000000000001'::uuid, 'Auth identifica usuário A');
select results_eq($$select name from public.businesses order by name$$, array['Empresa A'], 'A vê apenas A');
select is((select count(*)::integer from public.memberships), 1, 'A vê somente seu vínculo, sem listar colegas');
select is((select count(*)::integer from public.businesses where id = '20000000-0000-0000-0000-000000000002'), 0, 'Conhecer UUID de B não permite ler B');
select is((select count(*)::integer from public.memberships where business_id = '20000000-0000-0000-0000-000000000002'), 0, 'A não lê vínculos de B');
select throws_ok($$insert into public.memberships (business_id, user_id, role) values ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'owner')$$, '42501', null, 'A não cria vínculo privilegiado em B');
select throws_ok($$insert into public.businesses (name) values ('Empresa forjada')$$, '42501', null, 'Cliente não cria empresa');
select throws_ok($$update public.businesses set name = 'Alterada' where id = '20000000-0000-0000-0000-000000000002'$$, '42501', null, 'A não altera empresa B');
select throws_ok($$delete from public.memberships where business_id = '20000000-0000-0000-0000-000000000002'$$, '42501', null, 'A não exclui vínculos de B');
select throws_ok($$select helix_admin.create_business('Forjada', '10000000-0000-0000-0000-000000000001')$$, '42501', null, 'Cliente não chama administração');

-- Metadados do cliente não participam de nenhuma decisão de autorização.
set local request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000001","role":"authenticated","business_id":"20000000-0000-0000-0000-000000000002","user_metadata":{"role":"owner","business_id":"20000000-0000-0000-0000-000000000002"}}';
select results_eq($$select name from public.businesses order by name$$, array['Empresa A'], 'Metadados forjados não mudam a empresa autorizada');

set local request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000002","role":"authenticated"}';
select is(auth.uid(), '10000000-0000-0000-0000-000000000002'::uuid, 'Auth identifica usuário B');
select results_eq($$select name from public.businesses order by name$$, array['Empresa B'], 'B vê apenas B');
select is((select count(*)::integer from public.memberships), 1, 'B vê somente seu vínculo');
select is((select count(*)::integer from public.businesses where id = '20000000-0000-0000-0000-000000000001'), 0, 'B não lê A');

set local request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000003","role":"authenticated"}';
select is(auth.uid(), '10000000-0000-0000-0000-000000000003'::uuid, 'Auth identifica usuário com dois vínculos');
select results_eq($$select name from public.businesses order by name$$, array['Empresa A', 'Empresa B'], 'Usuário AB vê A e B');
select is((select count(*)::integer from public.memberships), 2, 'AB vê seus dois vínculos e nenhum vínculo de colegas');
select throws_ok($$update public.memberships set role = 'owner' where user_id = auth.uid()$$, '42501', null, 'Membro não eleva o próprio papel');
select throws_ok($$update public.memberships set user_id = '10000000-0000-0000-0000-000000000001' where user_id = auth.uid()$$, '42501', null, 'Membro não falsifica identidade no vínculo');
select throws_ok($$update public.memberships set business_id = '20000000-0000-0000-0000-000000000002' where user_id = auth.uid()$$, '42501', null, 'Membro não troca empresa do vínculo');
select throws_ok($$delete from public.businesses$$, '42501', null, 'Membro não exclui empresas');

set local request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000004","role":"authenticated","user_metadata":{"role":"owner","business_id":"20000000-0000-0000-0000-000000000001"}}';
select is(auth.uid(), '10000000-0000-0000-0000-000000000004'::uuid, 'Auth identifica usuário sem vínculo');
select is((select count(*)::integer from public.businesses), 0, 'Usuário sem vínculo não vê empresas nem com metadados forjados');
select is((select count(*)::integer from public.memberships), 0, 'Usuário sem vínculo não vê vínculos');
select throws_ok($$insert into public.memberships (business_id, user_id, role) values ('20000000-0000-0000-0000-000000000001', auth.uid(), 'owner')$$, '42501', null, 'Usuário sem vínculo não se cadastra como owner');

set local request.jwt.claims = '{"role":"authenticated","user_metadata":{"role":"owner"}}';
select is(auth.uid(), null::uuid, 'Contexto sem sub não inventa identidade');
select is((select count(*)::integer from public.businesses), 0, 'Sem identidade não há empresa autorizada');
select is((select count(*)::integer from public.memberships), 0, 'Sem identidade não há vínculo autorizado');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is(current_user::text, 'anon', 'Verificação anônima executada como anon');
select ok(not (select rolsuper or rolbypassrls from pg_roles where rolname = current_user), 'Anônimo não ignora RLS');
select is(auth.uid(), null::uuid, 'Anônimo não tem identidade');
select throws_ok($$select * from public.businesses$$, '42501', null, 'Anônimo não lê empresas');
select throws_ok($$select * from public.memberships$$, '42501', null, 'Anônimo não lê vínculos');
select throws_ok($$insert into public.businesses (name) values ('Anônima')$$, '42501', null, 'Anônimo não cria empresa');
select throws_ok($$insert into public.memberships (business_id, user_id, role) values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', 'owner')$$, '42501', null, 'Anônimo não cria vínculo');
select throws_ok($$update public.memberships set role = 'owner'$$, '42501', null, 'Anônimo não altera papéis');
select throws_ok($$select helix_admin.create_business('Anônima', '10000000-0000-0000-0000-000000000004')$$, '42501', null, 'Anônimo não chama administração');

-- Verificar também a barreira RLS de escrita, isoladamente dos grants.
-- Os grants temporários abaixo são revertidos ao fim do teste e NÃO pertencem à migração.
reset role;
grant insert, update, delete on public.businesses, public.memberships to authenticated;
set local role authenticated;
set local request.jwt.claims = '{"sub":"10000000-0000-0000-0000-000000000003","role":"authenticated"}';
select throws_ok($$insert into public.businesses (name) values ('Tentativa RLS')$$, '42501', null, 'RLS bloqueia criação mesmo com grant temporário');
select throws_ok($$insert into public.memberships (business_id, user_id, role) values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', 'owner')$$, '42501', null, 'RLS bloqueia vínculo privilegiado mesmo com grant');
with changed as (update public.memberships set role = 'owner' where user_id = auth.uid() returning *)
select is((select count(*)::integer from changed), 0, 'RLS bloqueia elevação mesmo com grant');
with changed as (update public.businesses set name = 'Alterada' returning *)
select is((select count(*)::integer from changed), 0, 'RLS bloqueia alterações de empresas mesmo com grant');
with removed as (delete from public.businesses returning *)
select is((select count(*)::integer from removed), 0, 'RLS bloqueia exclusão mesmo com grant');

reset role;
select is((select count(*)::integer from public.businesses), 2, 'Empresas permanecem intactas após ataques');
select is((select count(*)::integer from public.memberships), 5, 'Vínculos permanecem intactos após ataques');
select is((select count(*)::integer from public.memberships where role = 'owner'), 2, 'Papéis privilegiados permanecem intactos');

select * from finish();
rollback;
