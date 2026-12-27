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
  expected text := '2026-12-27';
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
  submitted:=public.submit_plate_order(actor_id,request_id,
    jsonb_build_object('acknowledgment',true,'licenseVersion',expected),items,'license-review@example.test');
  if not exists(select 1 from public.plate_orders where id=submitted and license_version=expected)
    or not exists(select 1 from public.audit_events where entity_id=submitted and event_type='order.submitted'
      and payload->>'license_version'=expected)
    then raise exception 'Wrong license version on order or audit record'; end if;
  if public.submit_plate_order(actor_id,request_id,'{"acknowledgment":true}',items,'license-review@example.test')<>submitted
    or not exists(select 1 from public.plate_orders where id=submitted and license_version=expected)
    then raise exception 'Retry must preserve the original version'; end if;
  raise notice 'PASS submitted and audited version, retry and permissions';
end $$;
rollback;
