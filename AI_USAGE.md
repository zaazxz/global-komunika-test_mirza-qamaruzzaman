# Dokumentasi Penggunaan AI Coding Tools

Dokumen ini mencatat penggunaan AI coding assistant selama pengerjaan proyek **MiniShop** sesuai ketentuan technical test.

---

## 1. Tools AI yang Dipakai

- **Antigravity IDE** (AI Coding Assistant) - digunakan untuk membantu *slicing* antarmuka frontend dari mockup desain, penyusunan dokumentasi API/Postman, integrasi state frontend ke backend REST API, serta penyederhanaan kode agar cepat dipahami dan mudah dirawat.

---

## 2. Alasan & Alur Penggunaan

Bagian **frontend (UI slicing)**, yang mencakup 6 halaman utama beserta komponen interaktif seperti sidebar responsif, navbar, modal detail produk, modal CRUD admin, drawer keranjang, drawer detail pesanan, dan toast, membutuhkan waktu pengerjaan paling besar. Dengan bantuan AI:
1. **UI slicing diselesaikan terlebih dahulu** secara cepat dan konsisten sesuai mockup agar seluruh alur visual siap diuji.
2. **Integrasi ke API & penyederhanaan kode** dilakukan setelah kontrak endpoint jelas (melalui Postman collection), dengan menjaga struktur kode tetap sederhana (`useState`, `useEffect`, `async function`, dan pemanggilan `axios` langsung di tiap halaman) supaya mudah dibaca dalam waktu singkat.

---

## 3. Contoh Prompt yang Dipakai

### Prompt 1 - Slicing UI Frontend & Interaktivitas Berdasarkan Mockup
Digunakan untuk mempercepat pembangunan seluruh halaman frontend agar sesuai mockup dan responsif menggunakan Flexbox:

```text
Kamu adalah seorang frontend developer dengan keahlian lebih dari 3 tahun menggunakan React dan Tailwind. Tugas kamu saat ini adalah slicing page berdasarkan mockup yang diberikan:

1. Slicing docs/mockup/admin-login.png untuk frontend/src/pages/auth/LoginPage.tsx
2. Slicing docs/mockup/admin-products.png untuk frontend/src/pages/admin/ProductPage.tsx
3. Slicing docs/mockup/admin-orders.png untuk frontend/src/pages/admin/OrdersPage.tsx
4. Slicing docs/mockup/catalog.png untuk frontend/src/pages/shop/CatalogPage.tsx
5. Slicing docs/mockup/checkout.png untuk frontend/src/pages/shop/CheckoutPage.tsx
6. Slicing docs/mockup/order-success.png untuk frontend/src/pages/shop/InvoicePage.tsx
7. Periksa juga seluruh mockup di docs/mockup untuk melihat interaktivitas tiap halamannya.

Catatan:
1. Pastikan desain sesuai mockup yang diberikan.
2. Pastikan interaktivitas seperti sidebar, navbar, modal, dan toast dieksekusi sesuai design.
3. Pastikan desain dibuat responsive.
4. Buat desain menggunakan Flexbox, jangan Grid.
```

### Prompt 2 - Integrasi Frontend ke API, Fitur Gambar & Penyederhanaan Kode
Digunakan untuk menghubungkan seluruh halaman frontend ke Laravel REST API (JWT Auth) sekaligus menjaga kode tetap sederhana dan mudah dibaca:

```text
Baca docs/postman/MiniShop.postman_collection.json untuk daftar endpoint dan kontrak API-nya, lalu integrasikan frontend ke backend:
- Hubungkan CatalogPage (filter kategori, search, skeleton loading, error state), CheckoutPage (validasi form & error stok), InvoicePage, serta halaman Admin (CRUD produk dan manajemen status pesanan).
- Simpan cart dan lastOrder di localStorage menggunakan Zustand persist agar tidak hilang saat refresh.
- Pada modal produk admin, tambahkan preview gambar dan opsi upload file langsung atau input URL gambar.
- Buat kode sesederhana mungkin agar mudah dibaca dalam waktu singkat: panggil axios langsung di dalam function masing-masing halaman dan store, hindari abstraksi atau tipe generik yang rumit.
```
