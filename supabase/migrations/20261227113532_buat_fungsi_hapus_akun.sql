-- Menghapus akun yang sedang masuk. Profil dan lamarannya ikut terhapus (on delete cascade).
-- Perlu security definer karena pengguna biasa tidak punya akses ke auth.users.
-- Fungsi ini tidak menerima id dari luar, jadi orang hanya bisa menghapus akunnya sendiri.
create function public.hapus_akun()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Belum masuk' using errcode = '42501';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;

comment on function public.hapus_akun() is 'Dipakai tombol Hapus akun di web.';

revoke execute on function public.hapus_akun() from public, anon;
grant execute on function public.hapus_akun() to authenticated;
