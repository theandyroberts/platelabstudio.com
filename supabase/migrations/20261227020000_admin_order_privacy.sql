begin;

-- RLS controls which orders a customer sees. Column grants also keep payment
-- tracking and the admin edit version out of customer API responses.
revoke all privileges on table public.plate_orders from public, anon, authenticated;
grant select (id, reference, created_at, user_id, recipient_email, status, details, items,
  estimate_usd, license_version, email_status, email_sent_at, email_attempts,
  email_attempted_at, fulfillment_status) on public.plate_orders to authenticated;

-- The general staff audit policy also admits non-admin catalog staff.
create policy order_status_admin_only on public.audit_events as restrictive
  for select to authenticated
  using (event_type <> 'order.status_changed' or private.is_staff('system_admin'));

notify pgrst, 'reload schema';
commit;
