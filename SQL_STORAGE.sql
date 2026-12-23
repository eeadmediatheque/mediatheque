-- A executer dans Supabase > SQL Editor (en plus du premier script)
create policy "upload equipe" on storage.objects for insert to authenticated
  with check (bucket_id = 'medias' and exists (select 1 from public.profiles where id = auth.uid()));
create policy "lecture publique medias" on storage.objects for select
  using (bucket_id = 'medias');
create policy "suppression admin medias" on storage.objects for delete to authenticated
  using (bucket_id = 'medias' and exists (select 1 from public.profiles where id = auth.uid() and role='admin'));
