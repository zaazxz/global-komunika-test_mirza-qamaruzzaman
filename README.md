# MiniShop - Product Catalog & Cart

MiniShop adalah aplikasi web e-commerce sederhana yang terdiri dari **Toko Online (Publik)** untuk menjelajahi katalog produk, mengelola keranjang belanja, dan melakukan checkout, serta **Panel Admin (Terproteksi JWT)** untuk mengelola data produk dan memantau pesanan pelanggan.

---

## 1. Fitur Utama

### Toko Online (Publik)
- **Katalog Produk (`/`)**: Daftar produk lengkap dengan foto/ilustrasi kategori, harga, deskripsi singkat, dan badge status stok (`Stok X`, `Sisa X`, `Stok habis`).
- **Pencarian & Filter Kategori**: Pencarian produk secara langsung dan filter kategori (`Semua`, `Fashion`, `Elektronik`, `Makanan`, `Aksesoris`).
- **Detail Produk**: Modal detail produk dengan deskripsi lengkap, stok tersedia, dan pengatur jumlah (*stepper*).
- **Keranjang Belanja (*Slide-over Drawer*)**: Tambah/ubah/hapus item, kalkulasi total otomatis, validasi batas stok (`Maksimal stok tersedia`), serta **tersimpan di `localStorage`** agar tidak hilang saat halaman di-refresh.
- **Checkout (`/checkout`) & Invoice (`/invoice`)**: Validasi alamat pengiriman (termasuk nomor telepon minimal 10 digit), pengurangan stok secara atomik di backend, dan halaman konfirmasi pesanan berhasil.

### Panel Admin (JWT Auth)
- **Login Admin (`/login`)**: Autentikasi berbasis JWT (`Authorization: Bearer <token>`).
- **Kelola Produk (`/admin/products`)**: Statistik ringkas, pencarian, pagination, tambah/edit produk (mendukung upload gambar atau URL gambar beserta preview langsung), dan hapus produk dengan modal konfirmasi serta notifikasi toast.
- **Kelola Pesanan (`/admin/orders`)**: Statistik pesanan, pencarian berdasarkan ID/pembeli, pagination, drawer detail pesanan, dan pembaruan status pesanan (`Dikonfirmasi`, `Diproses`, `Dikirim`, `Dibatalkan`).

---

## 2. Tech Stack & Alasan Pemilihan

| Layer | Teknologi | Alasan Singkat |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8 | Pengembangan cepat, *type-safe*, dan performa build ringan. |
| **Styling** | Tailwind CSS v4 | Memudahkan implementasi desain responsif berbasis **Flexbox** sesuai design system. |
| **State & HTTP** | Zustand (persist `localStorage`), Axios | State management ringan dengan persistensi keranjang bawaan serta interceptor JWT yang bersih. |
| **Backend** | Laravel (PHP ^8.3) | Ekosistem matang untuk REST API, validasi input, migrasi, dan transaksi database. |
| **Auth** | JWT (`php-open-source-saver/jwt-auth`) | Autentikasi stateless yang cocok untuk SPA frontend terpisah. |
| **Database** | SQLite / MySQL | Praktis dijalankan secara lokal maupun di container Docker dengan dukungan `lockForUpdate()`. |

---

## 3. Cara Menjalankan Project Secara Lokal

### Prasyarat
- PHP `^8.3` & Composer
- Node.js `^20` / `^22` & npm
- *(Opsional)* Docker & Docker Compose

### A. Menjalankan Manual (Lokal)

#### 1. Backend (Laravel)
```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret
```
Pilih salah satu konfigurasi database di `backend/.env`:
- **Opsi 1 - SQLite (Default)**: tidak perlu server database tambahan, cukup pastikan `DB_CONNECTION=sqlite` (file `database/database.sqlite` otomatis dipakai).
- **Opsi 2 - MySQL**: uncomment blok MySQL di `backend/.env` dan sesuaikan `DB_HOST` (`127.0.0.1` untuk lokal atau `mysql` jika memakai container di `development-network`), `DB_PORT=3306`, `DB_DATABASE=minishop-dev`, `DB_USERNAME`, serta `DB_PASSWORD`.

Setelah itu, jalankan migrasi, seeder, dan storage link:
```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=0.0.0.0 --port=8000
```
Backend berjalan di `http://localhost:8000`.

#### 2. Frontend (React + Vite)
Buka terminal baru:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173`.

> **Catatan `VITE_API_URL` (Tanpa Docker / Static Build):**
> - Pada mode development lokal (`npm run dev`), `frontend/.env.example` sudah mengatur `VITE_API_URL=/api` dan `VITE_PROXY_TARGET=http://localhost:8000` sehingga request otomatis diteruskan oleh Vite proxy ke backend tanpa kendala CORS.
> - Jika menggunakan hasil *static production build* (`npm run build` atau deploy terpisah ke Vercel/Netlify tanpa proxy `vite dev`), ubah `VITE_API_URL` menjadi URL backend langsung (contoh: `VITE_API_URL=http://localhost:8000/api` atau URL backend produksi).

### B. Menjalankan dengan Docker Compose
```bash
cp compose.example.yaml compose.yaml
docker compose up --build
```
Konfigurasi frontend menggunakan `VITE_API_URL=/api` dengan Vite proxy (`VITE_PROXY_TARGET=http://global-komunika-be:8000` di Docker atau `http://localhost:8000` di lokal), sehingga aman dari kendala CORS baik lewat `localhost` maupun tunnel seperti `ngrok`.

### Akun Admin Default (Seeder)
- **Email**: `admin@minishop.id`
- **Kata sandi**: `password123`

---

## 4. Daftar Endpoint API

Base URL: `http://localhost:8000/api`  
Postman Collection tersedia di [`docs/postman/MiniShop.postman_collection.json`](docs/postman/MiniShop.postman_collection.json).

### Autentikasi & Profil Admin

| Method | Endpoint | Auth | Keterangan | Contoh Request / Response Singkat |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Publik | Login admin & dapatkan JWT | Req: `{"email":"admin@minishop.id","password":"password123"}` → Res: `{"token":"...","user":{...}}` |
| `GET` | `/auth/me` | Bearer | Ambil profil admin aktif | Res: `{"id":1,"name":"Admin Minishop","email":"admin@minishop.id","initials":"AM"}` |
| `POST` | `/auth/logout` | Bearer | Invalidate token JWT | Res: `{"message":"Berhasil keluar."}` |

### Shop (Publik)

| Method | Endpoint | Auth | Keterangan | Contoh Request / Response Singkat |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/products` | Publik | Daftar produk (`?category=&search=`) | Res: `{"data":[{"id":1,"name":"Kaos Katun Sora","price":125000,"stock":5,...}]}` |
| `GET` | `/products/{id}` | Publik | Detail satu produk | Res: `{"id":1,"name":"Kaos Katun Sora",...}` |
| `POST` | `/orders` | Publik | Buat pesanan & kurangi stok atomik | Req: `{"name":"Nadia","phone":"081234567890","address":"...","items":[{"product_id":1,"quantity":1}]}` → `201` |
| `GET` | `/orders/{orderCode}` | Publik | Ringkasan invoice pesanan | Res: `{"data":{"order_code":"#MS-20260816-001","total":125000,"items":[...]}}` |

### Admin - Kelola Produk & Pesanan

| Method | Endpoint | Auth | Keterangan | Contoh Request / Response Singkat |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/admin/products` | Bearer | List produk + pagination & stats | Res: `{"data":[...],"meta":{...},"stats":{"total_products":...,"low_stock":...,"out_of_stock":...}}` |
| `POST` | `/admin/products` | Bearer | Tambah produk (`multipart/form-data`) | Field: `name`, `category`, `price`, `stock`, `short_description`, `description`, `image` / `image_url` |
| `PUT` / `PATCH` | `/admin/products/{id}` | Bearer | Edit produk (gunakan `POST` + `_method=PUT` untuk upload file) | Field sama seperti `POST`, mendukung `image` atau `image_url` |
| `DELETE` | `/admin/products/{id}` | Bearer | Hapus produk | Res: `{"message":"Produk dihapus"}` |
| `GET` | `/admin/orders` | Bearer | List pesanan + pagination & stats | Res: `{"data":[...],"meta":{...},"stats":{"total_orders":...,"processing":...,"confirmed":...}}` |
| `GET` | `/admin/orders/{id}` | Bearer | Detail pesanan & item pembeli | Res: `{"data":{"order_code":"#MS-...","items":[...]}}` |
| `PATCH` | `/admin/orders/{id}/status` | Bearer | Ubah status pesanan | Req: `{"status":"Diproses"}` (`Dikonfirmasi` \| `Diproses` \| `Dikirim` \| `Dibatalkan`) |

---

## 5. Known Limitations

1. **Belum Ada Payment Gateway & Integrasi Kurir**: Sesuai cakupan studi kasus, checkout langsung mencatat pesanan dengan ongkir `Gratis` tanpa integrasi pembayaran pihak ketiga.
2. **Belum Ada Refresh Token Rotation**: Token JWT yang kedaluwarsa akan otomatis menghapus sesi dan mengarahkan admin kembali ke halaman `/login` saat menerima respons `401`.
3. **Cakupan Automated Test Terbatas**: Verifikasi saat ini berfokus pada TypeScript type-checking (`tsc -b`), production build (`vite build`), linting (`eslint`), serta pengujian manual/Postman; suite test end-to-end otomatis belum ditambahkan.
4. **Halaman Register & Lupa Password**: Tidak disertakan karena akses admin menggunakan akun seeder yang telah ditentukan.
5. **Clean Code & DRY (Don't Repeat Yourself)**: Karena keterbatasan waktu dan prioritas agar kode cepat dibaca, beberapa logika pemanggilan API (`axios`), mapping data, dan penanganan error `401` masih ditulis langsung di masing-masing halaman tanpa diekstrak ke service/helper terpusat.
6. **Belum Ada Akun & Riwayat Pesanan Pembeli**: Pembeli melakukan *guest checkout* tanpa login; riwayat pesanan hanya dapat dipantau melalui panel admin atau tautan `/invoice?code=...`.
7. **Proxy Development untuk Production Build**: Pengaturan `VITE_API_URL=/api` mengandalkan proxy `vite dev` untuk menghindari CORS saat pengembangan lokal maupun via `ngrok`; untuk deployment static frontend terpisah, `VITE_API_URL` perlu diarahkan langsung ke URL backend produksi.


