# Dokumentasi Penggunaan AI Coding Tools

Dokumen ini mencatat penggunaan AI coding assistant selama pengerjaan proyek **MiniShop** sesuai ketentuan technical test.

---

## 1. Tools AI yang Dipakai

- **Antigravity IDE** (AI Coding Assistant) - digunakan untuk membantu *slicing* antarmuka frontend dari mockup desain, penyusunan dokumentasi API/Postman, serta integrasi state frontend ke backend REST API.

---

## 2. Alasan Penggunaan

Bagian **frontend (UI slicing)**, yang mencakup 6 halaman utama beserta komponen interaktif seperti sidebar responsif, navbar, modal detail produk, modal CRUD admin, drawer keranjang, drawer detail pesanan, dan toast, membutuhkan waktu pengerjaan paling besar. Dengan bantuan AI untuk melakukan *slicing* cepat dan konsisten terhadap mockup, waktu pengerjaan dapat difokuskan lebih banyak pada integrasi API, validasi stok, dan alur checkout.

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

