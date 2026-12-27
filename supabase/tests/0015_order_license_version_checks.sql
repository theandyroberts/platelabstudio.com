-- No checkout, mail or project data persists.
begin;
insert into auth.users(id,email,raw_user_meta_data)
  values('25ba8ae3-1a66-4db3-9cd6-31b1ff9669ce','license-review@example.test','{}');
select set_config('request.jwt.claim.sub','25ba8ae3-1a66-4db3-9cd6-31b1ff9669ce',true);
do $$
declare
  actor_id uuid := auth.uid();
  scene uuid;
  clip_id uuid;
  request_id uuid := gen_random_uuid();
  submitted uuid;
  items jsonb;
  expected text := 'test-version';
  accepted_at timestamptz;
  payload_details jsonb;
  snapshot jsonb := jsonb_build_object('version',expected,'title','License','notice','Notice','agreement','I agree',
    'sections',jsonb_build_array(jsonb_build_object('title','One','text','Terms')));
begin
  if has_function_privilege('authenticated','public.submit_plate_order(uuid,uuid,jsonb,jsonb,text)','execute')
    or has_function_privilege('anon','public.submit_plate_order(uuid,uuid,jsonb,jsonb,text)','execute')
    then raise exception 'Order submission must remain server only'; end if;
  select scene_id into scene from public.start_project('License QA','License QA','Version test');
  select public.add_clip_to_scene(scene,id) into clip_id from public.stock_clips where status='live' order by id limit 1;
  perform public.set_scene_clip_status(clip_id,'selected',version) from public.scene_clips where id=clip_id;
  select jsonb_build_array(jsonb_build_object('id',c.id,'version',c.version,'inFrame',c.in_frame,
    'outFrame',c.out_frame,'estimateUsd',k.source_metadata#>>'{pricing,totalUsd}')) into items
    from public.scene_clips c join public.stock_clips k on k.id=c.stock_clip_id where c.id=clip_id;
  foreach payload_details in array array[
    jsonb_build_object('acknowledgment',true,'licenseVersion',expected),
    jsonb_build_object('licenseAccepted',false,'licenseSnapshot',snapshot),
    jsonb_build_object('licenseAccepted','true'::text,'licenseSnapshot',snapshot),
    jsonb_build_object('licenseAccepted',true)
  ] loop
    begin
      perform public.submit_plate_order(actor_id,request_id,payload_details,items,'license-review@example.test');
      raise exception 'Accepted an order without explicit agreement or terms';
    exception when sqlstate '22023' then null;
    end;
  end loop;
  submitted:=public.submit_plate_order(actor_id,request_id,
    jsonb_build_object('licenseAccepted',true,'licenseSnapshot',snapshot),items,'license-review@example.test');
  select license_accepted_at into accepted_at from public.plate_orders
    where id=submitted and user_id=actor_id and license_version=expected and details->'licenseSnapshot'=snapshot;
  if accepted_at is distinct from statement_timestamp() or not exists(
    select 1 from public.audit_events where entity_id=submitted and event_type='order.submitted'
    and actor_user_id=actor_id and payload->>'license_version'=expected
    and (payload->>'license_accepted_at')::timestamptz=accepted_at)
    then raise exception 'Missing or inconsistent acceptance record'; end if;
  if public.submit_plate_order(actor_id,request_id,'{}',items,'license-review@example.test')<>submitted
    or not exists(select 1 from public.plate_orders where id=submitted and license_version=expected
       and license_accepted_at=accepted_at and details->'licenseSnapshot'=snapshot)
    then raise exception 'Retry must preserve the original acceptance'; end if;
  if has_column_privilege('authenticated','public.plate_orders','license_accepted_at','UPDATE')
    or not has_column_privilege('authenticated','public.plate_orders','license_accepted_at','SELECT')
    then raise exception 'Unexpected acceptance privileges'; end if;
  raise notice 'PASS mandatory agreement, accepted version and timestamp, retry, audit and permissions';
end $$;
rollback;
