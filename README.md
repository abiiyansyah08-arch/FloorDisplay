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
Masuk sebagai editor, lalu upload file Excel. Pertama kali, lengkapi 4 jenis (margin, replenishment, penjualan bulan lalu dan bulan ini), boleh satu per satu. Setelah itu cukup upload file yang berubah. File penjualan mengganti seluruh data bulan tersebut.

## 4. Pasang sebagai aplikasi
Upload juga `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, dan `apple-touch-icon.png` sejajar dengan `index.html`.
- Android / komputer (Chrome, Edge): tombol "Instal aplikasi" di halaman, atau menu browser > Instal aplikasi / Tambahkan ke layar utama.
- iPhone / iPad: buka di Safari > Bagikan > Tambahkan ke Layar Utama.
