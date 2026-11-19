begin;

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null constraint businesses_name_not_blank check (length(btrim(name)) > 0),
  created_at timestamptz not null default now()
);

create table public.memberships (
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null constraint memberships_role_valid check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);

-- A PK atende consultas por empresa; este índice atende consultas pelo usuário.
create index memberships_user_business_idx on public.memberships (user_id, business_id);

alter table public.businesses enable row level security;
alter table public.memberships enable row level security;

-- A autorização vem da identidade validada pelo Auth, nunca de user_metadata.
create policy memberships_select_own on public.memberships
  for select to authenticated
  using (user_id = (select auth.uid()));

-- A consulta de memberships tem uma política própria que não consulta businesses.
-- Isso evita recursão entre políticas.
create policy businesses_select_member on public.businesses
  for select to authenticated
  using (
    exists (
      select 1 from public.memberships as membership
      where membership.business_id = businesses.id
        and membership.user_id = (select auth.uid())
    )
  );

revoke all on public.businesses, public.memberships from public, anon, authenticated, service_role;
grant usage on schema public to authenticated;
grant select on public.businesses, public.memberships to authenticated;
-- Sem grants de escrita e sem políticas INSERT/UPDATE/DELETE: duas barreiras.
revoke create on schema public from public, anon, authenticated;

-- Administração local via conexão postgres; este schema não é exposto pela API.
create schema helix_admin;
revoke all on schema helix_admin from public, anon, authenticated, service_role;

create function helix_admin.create_business(p_name text, p_owner_user_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  business_id uuid;
begin
  insert into public.businesses (name)
  values (p_name)
  returning id into business_id;

  insert into public.memberships (business_id, user_id, role)
  values (business_id, p_owner_user_id, 'owner');

  return business_id;
end;
$$;

revoke all on function helix_admin.create_business(text, uuid)
  from public, anon, authenticated, service_role;

comment on function helix_admin.create_business(text, uuid) is
  'Administração local: cria empresa e vínculo owner atomicamente, sem elevar privilégios do chamador.';

commit;
