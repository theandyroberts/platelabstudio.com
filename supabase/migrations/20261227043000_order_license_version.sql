-- Persist the server-validated version on new orders and audit events. Historical records stay intact.
create or replace function public.submit_plate_order(actor uuid, request_key uuid, order_details jsonb, order_items jsonb, recipient text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; expected_count integer; actual_count integer; item jsonb; clip record; current_price numeric; total numeric:=0;
-- Older application instances omit licenseVersion during rolling deployments.
 reviewed_version text := coalesce(order_details->>'licenseVersion','discussion-draft-2026-11-18');
begin
 if actor is null or not exists(select 1 from auth.users where id=actor) then raise exception 'Authentication required' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text||request_key::text,0));
 select id into result from public.plate_orders where user_id=actor and submission_key=request_key;
 if result is not null then return result; end if;
 perform set_config('request.jwt.claim.sub',actor::text,true);
 if jsonb_typeof(order_items)<>'array' or jsonb_array_length(order_items) not between 1 and 100 or order_details->>'acknowledgment' is distinct from 'true' or btrim(reviewed_version)='' then raise exception 'Invalid checkout' using errcode='22023'; end if;
 perform 1 from public.scenes s join public.projects p on p.id=s.project_id
 where s.archived_at is null and p.status='active' and private.can_edit_scene(s.id) order by s.id for update of s;
 expected_count:=jsonb_array_length(order_items);
 select count(*) into actual_count from public.scene_clips c join public.scenes s on s.id=c.scene_id join public.projects p on p.id=s.project_id
 where c.in_order and s.archived_at is null and p.status='active' and private.can_edit_scene(s.id);
 if actual_count<>expected_count or (select count(distinct value->>'id') from jsonb_array_elements(order_items))<>expected_count then
 raise exception 'Your order changed. Review it again.' using errcode='40001'; end if;
 for item in select value from jsonb_array_elements(order_items) loop
  select c.*, k.source_metadata as metadata into clip from public.scene_clips c join public.stock_clips k on k.id=c.stock_clip_id
  where c.id=(item->>'id')::uuid for update of c;
  if not found or not private.can_edit_scene(clip.scene_id) or not clip.in_order or clip.version<>(item->>'version')::integer
    or clip.in_frame is distinct from (item->>'inFrame')::bigint or clip.out_frame is distinct from (item->>'outFrame')::bigint then
   raise exception 'Your plate selection changed. Review it again.' using errcode='40001'; end if;
  if clip.in_frame is not null and (clip.metadata#>>'{media,fps}')::numeric>0 and (clip.metadata#>>'{pricing,perMinuteUsd}')::numeric>0 and (clip.metadata#>>'{pricing,minimumMinutes}')::numeric>0 then
   current_price:=round((clip.metadata#>>'{pricing,perMinuteUsd}')::numeric*greatest((clip.metadata#>>'{pricing,minimumMinutes}')::numeric,(clip.out_frame-clip.in_frame+1)/(clip.metadata#>>'{media,fps}')::numeric/60));
  else current_price:=(clip.metadata#>>'{pricing,totalUsd}')::numeric; end if;
  if current_price is distinct from (item->>'estimateUsd')::numeric then raise exception 'Pricing changed. Review your order again.' using errcode='40001'; end if;
  total:=total+current_price;
 end loop;
 insert into public.plate_orders(user_id,submission_key,details,items,estimate_usd,license_version,recipient_email)
 values(actor,request_key,order_details - 'licenseVersion',order_items,total,reviewed_version,recipient) returning id into result;
 update public.scene_clips set in_order=false,version=version+1
 where id in(select (value->>'id')::uuid from jsonb_array_elements(order_items));
 insert into public.audit_events(actor_user_id,entity_type,entity_id,event_type,payload)
 values(actor,'plate_order',result,'order.submitted',jsonb_build_object('item_count',expected_count,'license_version',reviewed_version));
 return result;
end $$;
