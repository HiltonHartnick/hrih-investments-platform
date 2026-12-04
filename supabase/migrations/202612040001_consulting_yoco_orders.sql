-- Isolated HRIH Consulting digital-product order ledger.
-- Apply only to a dedicated Consulting Supabase project, never the client/CRM database.

create table if not exists public.consulting_orders (
  id uuid primary key,
  product_id text not null,
  product_title text not null,
  amount_cents integer not null check (amount_cents >= 200),
  currency text not null check (currency = 'ZAR'),
  customer_email text not null,
  status text not null default 'pending'
    check (status in ('pending', 'checkout_failed', 'paid', 'failed', 'expired')),
  yoco_checkout_id text unique,
  download_token_hash text not null,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists consulting_orders_created_at_idx
  on public.consulting_orders (created_at desc);
create index if not exists consulting_orders_status_idx
  on public.consulting_orders (status);

create table if not exists public.consulting_yoco_events (
  event_id text primary key,
  checkout_id text not null,
  event_type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now()
);

alter table public.consulting_orders enable row level security;
alter table public.consulting_yoco_events enable row level security;
revoke all on public.consulting_orders from anon, authenticated;
revoke all on public.consulting_yoco_events from anon, authenticated;
grant all on public.consulting_orders to service_role;
grant all on public.consulting_yoco_events to service_role;

create or replace function public.apply_yoco_consulting_event(
  p_event_id text, p_checkout_id text, p_event_type text, p_payload jsonb
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  inserted_count integer;
  updated_count integer;
begin
  insert into public.consulting_yoco_events(event_id, checkout_id, event_type, payload)
  values (p_event_id, p_checkout_id, p_event_type, p_payload)
  on conflict (event_id) do nothing;
  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then
    return jsonb_build_object('ok', true, 'duplicate', true);
  end if;

  if p_event_type = 'payment.succeeded' then
    update public.consulting_orders
      set status = 'paid', paid_at = coalesce(paid_at, now()), updated_at = now()
      where yoco_checkout_id = p_checkout_id and status in ('pending', 'failed');
  elsif p_event_type = 'payment.failed' then
    update public.consulting_orders
      set status = 'failed', updated_at = now()
      where yoco_checkout_id = p_checkout_id and status = 'pending';
  elsif p_event_type = 'checkout.expired' then
    update public.consulting_orders
      set status = 'expired', updated_at = now()
      where yoco_checkout_id = p_checkout_id and status = 'pending';
  else
    return jsonb_build_object('ok', true, 'ignored', true);
  end if;
  get diagnostics updated_count = row_count;
  return jsonb_build_object('ok', true, 'updated', updated_count);
end;
$$;

revoke all on function public.apply_yoco_consulting_event(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.apply_yoco_consulting_event(text, text, text, jsonb) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hrih-consulting-products', 'hrih-consulting-products', false, 10485760, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 10485760,
  allowed_mime_types = array['application/pdf'];

-- No storage.objects policies are granted to anon or authenticated.
-- Server-side service-role access creates short-lived signed URLs after paid-order verification.
