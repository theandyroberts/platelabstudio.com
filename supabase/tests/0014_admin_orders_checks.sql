begin;
insert into auth.users(id,email,raw_user_meta_data)
  values ('0b12742b-ecc2-408c-85fe-f03cb9358307','admin-orders-check@example.test','{}');
insert into public.plate_orders(id,reference,user_id,submission_key,details,items,license_version,recipient_email,email_status)
  values ('a7644001-c021-4f35-89b0-8ce15387fca5','QA-ADMIN-ORDERS','0b12742b-ecc2-408c-85fe-f03cb9358307',
          gen_random_uuid(),'{}','[{}]','test','admin-orders-check@example.test','sent');

set local role authenticated;
select set_config('request.jwt.claim.sub','0b12742b-ecc2-408c-85fe-f03cb9358307',true);
do $$
declare target uuid := 'a7644001-c021-4f35-89b0-8ce15387fca5';
begin
  if not exists (select from public.plate_orders where id=target and fulfillment_status='new')
    then raise exception 'Incorrect checkout defaults'; end if;
  if has_column_privilege('authenticated','public.plate_orders','payment_status','SELECT')
    or has_column_privilege('anon','public.plate_orders','payment_status','SELECT')
    or has_column_privilege('authenticated','public.plate_orders','payment_status','UPDATE')
    or has_column_privilege('authenticated','public.plate_orders','fulfillment_status','UPDATE')
    then raise exception 'Admin-only fields exposed'; end if;
  begin
    perform payment_status from public.plate_orders where id=target;
    raise exception 'Customer could read their own payment status';
  exception when insufficient_privilege then null; end;
  if has_function_privilege('anon','public.update_plate_order_status(uuid,integer,text,text,uuid)','EXECUTE')
    or has_function_privilege('authenticated','public.update_plate_order_status(uuid,integer,text,text,uuid)','EXECUTE')
    then raise exception 'Public status action'; end if;
  begin
    update public.plate_orders set payment_status='paid' where id=target;
    if found then raise exception 'Customer could mark their own order paid'; end if;
  exception when insufficient_privilege then null; end;
end $$;

set local role service_role;
do $$
declare target uuid := 'a7644001-c021-4f35-89b0-8ce15387fca5';
begin
  if not exists(select from public.plate_orders where id=target and payment_status='unpaid')
    then raise exception 'Invalid initial payment status'; end if;
  if not public.update_plate_order_status(target,1,'in_progress','paid',null)
    then raise exception 'Valid update failed'; end if;
  if public.update_plate_order_status(target,1,'stitched','unpaid',null)
    then raise exception 'Accepted stale update'; end if;
  begin
    perform public.update_plate_order_status(target,2,'other','unpaid',null);
    raise exception 'Invalid fulfillment accepted';
  exception when check_violation then null; end;
  begin
    perform public.update_plate_order_status(target,2,'delivered','other',null);
    raise exception 'Invalid payment accepted';
  exception when check_violation then null; end;
  if not exists(select from public.plate_orders where id=target and status_version=2 and payment_status='paid'
    and fulfillment_status='in_progress' and status='submitted' and email_status='sent')
    then raise exception 'Saved order mismatch'; end if;
  if (select count(*) from public.audit_events where entity_id=target and event_type='order.status_changed'
    and payload#>>'{previous,payment_status}'='unpaid' and payload->>'payment_status'='paid') <> 1
    then raise exception 'Missing audit record'; end if;
end $$;
rollback;
