# Dashboard Control Floor Display

## 1. Buat akun editor (Supabase)
1. Buka project Supabase → Authentication → Users → Add user → Create new user. Isi email dan password, centang Auto Confirm User.
2. Buka SQL Editor, jalankan (ganti emailnya):
   `insert into public.fd_editors(email) values ('nama@contoh.com');`
3. Di Authentication → Sign In / Providers, pastikan "Confirm email" aktif. Matikan "Allow new users to sign up" hanya jika aplikasi lain di project ini tidak membutuhkan pendaftaran.

## 2. Terbitkan (GitHub Pages)
1. Buat repository baru, upload `index.html`, `app.js`, `parse.js`, dan `README.md`.
2. Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.

Jangan upload file Excel ke repository. Jangan pernah menaruh key `service_role` / `secret` di file.

## 3. Isi data
Buka alamat dashboard, masuk sebagai editor, pilih 4 file Excel sekaligus: margin, replenishment, penjualan bulan lalu, dan bulan ini.
