begin;

-- Keep checkout submission, fulfillment, payment and email delivery independent.
alter table public.plate_orders
  add column fulfillment_status text not null default 'new'
    check (fulfillment_status in ('new', 'in_progress', 'stitched', 'delivered')),
  add column payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid')),
  add column status_version integer not null default 1;

create index plate_orders_newest on public.plate_orders (created_at desc, id desc);

-- Called by the admin server action. A stale editor must never undo another
-- administrator's payment or fulfillment change.
create function public.update_plate_order_status(
  target_order uuid, expected_version integer, fulfillment text, payment text, actor uuid
) returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  previous record;
begin
  select fulfillment_status, payment_status into previous
  from public.plate_orders where id = target_order and status_version = expected_version
  for update;
  if not found then return false; end if;

  update public.plate_orders
    set fulfillment_status = fulfillment, payment_status = payment, status_version = status_version + 1
    where id = target_order;

  insert into public.audit_events (actor_user_id, entity_type, entity_id, event_type, payload)
  values (actor, 'plate_order', target_order, 'order.status_changed',
    jsonb_build_object('previous', to_jsonb(previous), 'fulfillment_status', fulfillment,
                       'payment_status', payment, 'version', expected_version + 1));
  return true;
end $$;

revoke all on function public.update_plate_order_status(uuid,integer,text,text,uuid) from public, anon, authenticated;
grant execute on function public.update_plate_order_status(uuid,integer,text,text,uuid) to service_role;
notify pgrst, 'reload schema';
commit;
