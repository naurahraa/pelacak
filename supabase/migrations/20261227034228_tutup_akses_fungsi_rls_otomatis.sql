-- Fungsi bawaan Supabase untuk kunci otomatis tidak perlu bisa dipanggil dari web.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
