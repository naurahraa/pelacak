-- Pelacak: tabel awal
-- Kolom info yang kosong (null) berarti "Belum tahu".
-- Hari disimpan sebagai angka: 1 = Senin ... 5 = Jumat.

create table public.profil (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  hari_kuliah smallint[] not null default '{}'
    constraint profil_hari_kuliah_valid
    check (hari_kuliah <@ array[1,2,3,4,5]::smallint[] and cardinality(hari_kuliah) <= 5),
  dibuat_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now()
);

comment on table public.profil is 'Pengaturan tiap pengguna. Belum ada baris = belum lewat layar pilih hari kuliah.';

create table public.lamaran (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  perusahaan text not null
    constraint lamaran_perusahaan_valid check (char_length(btrim(perusahaan)) between 1 and 120 and char_length(perusahaan) <= 120),
  posisi text not null
    constraint lamaran_posisi_valid check (char_length(btrim(posisi)) between 1 and 120 and char_length(posisi) <= 120),
  status text not null
    constraint lamaran_status_valid check (status in ('disimpan', 'dikirim', 'interview', 'diterima', 'tidak_lanjut')),
  link_lowongan text
    constraint lamaran_link_valid check (link_lowongan ~* '^https?://' and char_length(link_lowongan) <= 2000),
  tanggal_kirim date,
  uang_saku integer
    constraint lamaran_uang_saku_valid check (uang_saku >= 0),
  sistem_kerja text
    constraint lamaran_sistem_kerja_valid check (sistem_kerja in ('on_site', 'hybrid', 'remote')),
  hari_masuk smallint[] not null default '{}'
    constraint lamaran_hari_masuk_valid
    check (hari_masuk <@ array[1,2,3,4,5]::smallint[] and cardinality(hari_masuk) <= 5),
  durasi_bulan smallint
    constraint lamaran_durasi_valid check (durasi_bulan between 1 and 60),
  tanggal_follow_up date,
  jumlah_follow_up smallint not null default 0
    constraint lamaran_jumlah_follow_up_valid check (jumlah_follow_up >= 0),
  catatan text
    constraint lamaran_catatan_valid check (char_length(catatan) <= 5000),
  dibuat_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now()
);

comment on table public.lamaran is 'Lamaran magang milik tiap pengguna.';
comment on column public.lamaran.uang_saku is 'Rupiah per bulan. Kosong = belum tahu.';
comment on column public.lamaran.tanggal_follow_up is 'Kosong = otomatis 7 hari setelah tanggal_kirim, dihitung di web.';

create index lamaran_user_id_idx on public.lamaran (user_id);

-- Waktu ubah terisi otomatis
create function public.isi_diubah_pada()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.diubah_pada := now();
  return new;
end;
$$;

create trigger profil_diubah before update on public.profil
  for each row execute function public.isi_diubah_pada();
create trigger lamaran_diubah before update on public.lamaran
  for each row execute function public.isi_diubah_pada();

-- Kunci: tiap orang hanya bisa membuka datanya sendiri
alter table public.profil enable row level security;
alter table public.lamaran enable row level security;

revoke all on public.profil, public.lamaran from anon, authenticated;
grant select, insert, update on public.profil to authenticated;
grant select, insert, update, delete on public.lamaran to authenticated;

create policy "Lihat profil sendiri" on public.profil
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Buat profil sendiri" on public.profil
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Ubah profil sendiri" on public.profil
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Lihat lamaran sendiri" on public.lamaran
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Tambah lamaran sendiri" on public.lamaran
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Ubah lamaran sendiri" on public.lamaran
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Hapus lamaran sendiri" on public.lamaran
  for delete to authenticated using ((select auth.uid()) = user_id);
