begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

select has_table('public', 'businesses', 'Empresas existem');
select has_table('public', 'memberships', 'Vínculos existem');
select col_is_pk('public', 'businesses', 'id', 'Empresa tem PK UUID');
select col_type_is('public', 'businesses', 'id', 'uuid', 'Identificador da empresa é UUID');
select col_is_pk('public', 'memberships', array['business_id', 'user_id'], 'Vínculo usa PK composta');
select col_not_null('public', 'businesses', 'created_at', 'Data da empresa é obrigatória');
select col_not_null('public', 'memberships', 'created_at', 'Data do vínculo é obrigatória');
select ok((select relrowsecurity from pg_class where oid = 'public.businesses'::regclass), 'RLS ativo nas empresas');
select ok((select relrowsecurity from pg_class where oid = 'public.memberships'::regclass), 'RLS ativo nos vínculos');
select ok(not (select prosecdef from pg_proc where oid = 'helix_admin.create_business(text,uuid)'::regprocedure), 'Administração é SECURITY INVOKER');
select ok((select proconfig @> array['search_path=""'] from pg_proc where oid = 'helix_admin.create_business(text,uuid)'::regprocedure), 'Função fixa search_path vazio');
select ok(not has_schema_privilege('authenticated', 'helix_admin', 'USAGE'), 'Cliente não acessa schema administrativo');
select ok(not has_function_privilege('authenticated', 'helix_admin.create_business(text,uuid)', 'EXECUTE'), 'Cliente não executa bootstrap');
select ok(not has_function_privilege('anon', 'helix_admin.create_business(text,uuid)', 'EXECUTE'), 'Anônimo não executa bootstrap');
select ok(not has_function_privilege('service_role', 'helix_admin.create_business(text,uuid)', 'EXECUTE'), 'Service role não executa bootstrap');
select ok(has_table_privilege('authenticated', 'public.businesses', 'SELECT'), 'Autenticado tem grant de leitura de empresas');
select ok(has_table_privilege('authenticated', 'public.memberships', 'SELECT'), 'Autenticado tem grant de leitura de vínculos');
select ok(not has_table_privilege('authenticated', 'public.businesses', 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'), 'Autenticado não tem grants de escrita em empresas');
select ok(not has_table_privilege('authenticated', 'public.memberships', 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'), 'Autenticado não tem grants de escrita em vínculos');
select ok(not has_table_privilege('anon', 'public.businesses', 'SELECT,INSERT,UPDATE,DELETE'), 'Anônimo não tem grants administrativos');
select ok(not has_table_privilege('anon', 'public.memberships', 'SELECT,INSERT,UPDATE,DELETE'), 'Anônimo não tem grants sobre vínculos');
select ok(not has_table_privilege('service_role', 'public.businesses', 'SELECT,INSERT,UPDATE,DELETE'), 'Service role não é o mecanismo administrativo da H02.1');

-- Identidades descartáveis, sem credenciais, somente na transação de teste.
insert into auth.users (id, email) values
  ('10000000-0000-0000-0000-000000000001', 'owner@example.invalid'),
  ('10000000-0000-0000-0000-000000000002', 'member@example.invalid');

select lives_ok(
  $$select helix_admin.create_business('Empresa de teste', '10000000-0000-0000-0000-000000000001')$$,
  'Administrador cria empresa e responsável'
);
select is((select count(*)::integer from public.businesses), 1, 'Uma empresa criada');
select is((select count(*)::integer from public.memberships where role = 'owner'), 1, 'Responsável criado junto da empresa');
select ok((select created_at is not null from public.businesses), 'Data da empresa preenchida');
select ok((select created_at is not null from public.memberships), 'Data do vínculo preenchida');

select throws_ok(
  $$select helix_admin.create_business('Sem identidade', '10000000-0000-0000-0000-999999999999')$$,
  '23503', null, 'Bootstrap rejeita usuário inexistente'
);
select is((select count(*)::integer from public.businesses), 1, 'Falha no vínculo não deixa empresa órfã');
select throws_ok($$select helix_admin.create_business('   ', '10000000-0000-0000-0000-000000000001')$$, '23514', null, 'Nome em branco rejeitado');
select throws_ok($$insert into public.businesses (name) values (null)$$, '23502', null, 'Nome nulo rejeitado');

select throws_ok(
  $$insert into public.memberships (business_id, user_id, role)
    select id, '10000000-0000-0000-0000-000000000001', 'member' from public.businesses$$,
  '23505', null, 'Par empresa/usuário não pode ser duplicado nem com outro papel'
);
select throws_ok(
  $$insert into public.memberships (business_id, user_id, role)
    select id, '10000000-0000-0000-0000-000000000002', 'superadmin' from public.businesses$$,
  '23514', null, 'Papel fora de owner/member rejeitado'
);
select throws_ok(
  $$insert into public.memberships (business_id, user_id, role)
    values ('20000000-0000-0000-0000-999999999999', '10000000-0000-0000-0000-000000000002', 'member')$$,
  '23503', null, 'Empresa inexistente rejeitada'
);
select throws_ok(
  $$insert into public.memberships (business_id, user_id, role)
    select id, '10000000-0000-0000-0000-999999999999', 'member' from public.businesses$$,
  '23503', null, 'Usuário inexistente rejeitado'
);
select throws_ok(
  $$insert into public.memberships (business_id, user_id, role)
    select id, '10000000-0000-0000-0000-000000000002', null from public.businesses$$,
  '23502', null, 'Papel nulo rejeitado'
);

insert into public.memberships (business_id, user_id, role)
  select id, '10000000-0000-0000-0000-000000000002', 'member' from public.businesses;
delete from auth.users where id = '10000000-0000-0000-0000-000000000002';
select is((select count(*)::integer from public.memberships), 1, 'Exclusão administrativa da identidade remove seu vínculo');
-- Limpeza administrativa explícita: unidades não têm cascata.
delete from public.units;
delete from public.businesses;
select is((select count(*)::integer from public.memberships), 0, 'Exclusão administrativa da empresa remove vínculos');

select * from finish();
rollback;
