-- Aanhegsels in die Beplanner (kwotasies, inspirasiefoto's). Privaat: net admins kan dit sien, oplaai of verwyder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('beplanner', 'beplanner', false, 20971520,
        array['image/jpeg','image/png','image/webp','image/heic','image/heif','image/gif','application/pdf',
              'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do nothing;

create policy "admin sien beplanner-lêers" on storage.objects for select to authenticated
  using (bucket_id = 'beplanner' and (select public.is_admin()));
create policy "admin laai beplanner-lêers op" on storage.objects for insert to authenticated
  with check (bucket_id = 'beplanner' and (select public.is_admin()));
create policy "admin verwyder beplanner-lêers" on storage.objects for delete to authenticated
  using (bucket_id = 'beplanner' and (select public.is_admin()));
