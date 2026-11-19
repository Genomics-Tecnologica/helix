begin;

create table public.units (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  name text not null check (length(btrim(name)) > 0),
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, id)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  name text not null check (length(btrim(name)) > 0),
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, id)
);

create table public.professionals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  display_name text not null check (length(btrim(display_name)) > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, id)
);

create unique index units_one_default on public.units(business_id) where is_default;

create table public.unit_services (
  business_id uuid not null,
  unit_id uuid not null,
  service_id uuid not null,
  price_cents integer not null check (price_cents >= 0),
  duration_minutes integer not null check (duration_minutes > 0),
  is_active boolean not null default true,
  primary key (business_id, unit_id, service_id),
  foreign key (business_id, unit_id) references public.units(business_id, id),
  foreign key (business_id, service_id) references public.services(business_id, id)
);
create index unit_services_service_idx on public.unit_services(business_id, service_id);

create table public.professional_units (
  business_id uuid not null,
  professional_id uuid not null,
  unit_id uuid not null,
  is_active boolean not null default true,
  primary key (business_id, professional_id, unit_id),
  foreign key (business_id, professional_id) references public.professionals(business_id, id),
  foreign key (business_id, unit_id) references public.units(business_id, id)
);
create index professional_units_unit_idx on public.professional_units(business_id, unit_id);

create table public.professional_unit_services (
  business_id uuid not null,
  professional_id uuid not null,
  unit_id uuid not null,
  service_id uuid not null,
  is_active boolean not null default true,
  primary key (business_id, professional_id, unit_id, service_id),
  foreign key (business_id, professional_id, unit_id)
    references public.professional_units(business_id, professional_id, unit_id),
  foreign key (business_id, unit_id, service_id)
    references public.unit_services(business_id, unit_id, service_id)
);
create index professional_unit_services_offer_idx
  on public.professional_unit_services(business_id, unit_id, service_id);

-- Constraints validam relações; apenas imutabilidade depende de OLD/NEW.
create function helix_admin.prevent_business_transfer()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.business_id is distinct from old.business_id then
    raise exception 'business_id não pode ser alterado' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function helix_admin.prevent_business_transfer() from public, anon, authenticated, service_role;

alter table public.units enable row level security;
revoke all on public.units from public, anon, authenticated, service_role;
grant select, insert on public.units to authenticated;
grant update (name, is_active) on public.units to authenticated;
create policy units_read on public.units for select to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = units.business_id and m.user_id = (select auth.uid()))
);
create policy units_insert on public.units for insert to authenticated with check (
  exists (select 1 from public.memberships m where m.business_id = units.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create policy units_update on public.units for update to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = units.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
) with check (
  exists (select 1 from public.memberships m where m.business_id = units.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create trigger units_business_immutable before update on public.units
for each row execute function helix_admin.prevent_business_transfer();

alter table public.services enable row level security;
revoke all on public.services from public, anon, authenticated, service_role;
grant select, insert, update on public.services to authenticated;
create policy services_read on public.services for select to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = services.business_id and m.user_id = (select auth.uid()))
);
create policy services_insert on public.services for insert to authenticated with check (
  exists (select 1 from public.memberships m where m.business_id = services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create policy services_update on public.services for update to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
) with check (
  exists (select 1 from public.memberships m where m.business_id = services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create trigger services_business_immutable before update on public.services
for each row execute function helix_admin.prevent_business_transfer();

alter table public.professionals enable row level security;
revoke all on public.professionals from public, anon, authenticated, service_role;
grant select, insert, update on public.professionals to authenticated;
create policy professionals_read on public.professionals for select to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = professionals.business_id and m.user_id = (select auth.uid()))
);
create policy professionals_insert on public.professionals for insert to authenticated with check (
  exists (select 1 from public.memberships m where m.business_id = professionals.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create policy professionals_update on public.professionals for update to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = professionals.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
) with check (
  exists (select 1 from public.memberships m where m.business_id = professionals.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create trigger professionals_business_immutable before update on public.professionals
for each row execute function helix_admin.prevent_business_transfer();

alter table public.unit_services enable row level security;
revoke all on public.unit_services from public, anon, authenticated, service_role;
grant select, insert, update on public.unit_services to authenticated;
create policy unit_services_read on public.unit_services for select to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = unit_services.business_id and m.user_id = (select auth.uid()))
);
create policy unit_services_insert on public.unit_services for insert to authenticated with check (
  exists (select 1 from public.memberships m where m.business_id = unit_services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create policy unit_services_update on public.unit_services for update to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = unit_services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
) with check (
  exists (select 1 from public.memberships m where m.business_id = unit_services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create trigger unit_services_business_immutable before update on public.unit_services
for each row execute function helix_admin.prevent_business_transfer();

alter table public.professional_units enable row level security;
revoke all on public.professional_units from public, anon, authenticated, service_role;
grant select, insert, update on public.professional_units to authenticated;
create policy professional_units_read on public.professional_units for select to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = professional_units.business_id and m.user_id = (select auth.uid()))
);
create policy professional_units_insert on public.professional_units for insert to authenticated with check (
  exists (select 1 from public.memberships m where m.business_id = professional_units.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create policy professional_units_update on public.professional_units for update to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = professional_units.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
) with check (
  exists (select 1 from public.memberships m where m.business_id = professional_units.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create trigger professional_units_business_immutable before update on public.professional_units
for each row execute function helix_admin.prevent_business_transfer();

alter table public.professional_unit_services enable row level security;
revoke all on public.professional_unit_services from public, anon, authenticated, service_role;
grant select, insert, update on public.professional_unit_services to authenticated;
create policy professional_unit_services_read on public.professional_unit_services for select to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = professional_unit_services.business_id and m.user_id = (select auth.uid()))
);
create policy professional_unit_services_insert on public.professional_unit_services for insert to authenticated with check (
  exists (select 1 from public.memberships m where m.business_id = professional_unit_services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create policy professional_unit_services_update on public.professional_unit_services for update to authenticated using (
  exists (select 1 from public.memberships m where m.business_id = professional_unit_services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
) with check (
  exists (select 1 from public.memberships m where m.business_id = professional_unit_services.business_id and m.user_id = (select auth.uid()) and m.role = 'owner')
);
create trigger professional_unit_services_business_immutable before update on public.professional_unit_services
for each row execute function helix_admin.prevent_business_transfer();

-- Backfill repetível: preserva unidades e nunca duplica a inicial.
insert into public.units (business_id, name, is_default)
select b.id, 'Unidade principal', true from public.businesses b
where not exists (select 1 from public.units u where u.business_id = b.id and u.is_default)
on conflict (business_id) where is_default do nothing;

create or replace function helix_admin.create_business(p_name text, p_owner_user_id uuid)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  business_id uuid;
begin
  insert into public.businesses (name) values (p_name) returning id into business_id;
  insert into public.memberships (business_id, user_id, role) values (business_id, p_owner_user_id, 'owner');
  insert into public.units (business_id, name, is_default) values (business_id, 'Unidade principal', true);
  return business_id;
end;
$$;
revoke all on function helix_admin.create_business(text, uuid) from public, anon, authenticated, service_role;
comment on function helix_admin.create_business(text, uuid) is
  'Administração SQL: empresa, owner e unidade inicial na mesma transação, sem elevação.';
commit;
