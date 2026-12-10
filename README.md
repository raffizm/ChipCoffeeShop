# ChipCoffee Shop

Aplikasi web e-commerce sederhana bertema coffee shop yang memungkinkan pelanggan melihat produk, mengelola keranjang belanja, dan melakukan pemesanan secara online. Aplikasi juga menyediakan halaman Admin untuk mengelola produk dan pesanan.

## 1. Tech Stack

| Teknologi | Kegunaan |
|---|---|
| Laravel 10 | Backend dan REST API |
| PHP | Bahasa pemrograman backend |
| React.js | Membangun antarmuka pengguna |
| Vite | Development server dan frontend build tool |
| PostgreSQL | Database relasional |
| Laravel Sanctum | Autentikasi berbasis API Token |
| Bootstrap & CSS | Styling dan responsive layout |
| Axios | Komunikasi frontend dengan backend |
| SweetAlert2 | Notifikasi dan konfirmasi interaksi |

**Alasan pemilihan teknologi:**
- Laravel menyediakan struktur backend yang terorganisir serta mempermudah pengembangan REST API.
- React memungkinkan pembuatan antarmuka yang interaktif dan reusable.
- PostgreSQL digunakan untuk menyimpan data secara relasional.
- Laravel Sanctum digunakan untuk autentikasi pengguna menggunakan Bearer Token.
- Vite mempercepat proses development frontend.

## 2. Fitur Aplikasi

### Customer
- Melihat daftar dan detail produk.
- Melihat kategori produk.
- Menambahkan produk ke keranjang.
- Melakukan checkout sebagai guest maupun customer.
- Melihat riwayat dan detail pesanan setelah login.
- Registrasi dan login pengguna.

### Admin
- Dashboard Admin.
- Melihat dan mengelola produk (CRUD).
- Mengunggah dan mengelola gambar produk.
- Melihat daftar pesanan.
- Melihat detail pesanan.

## 3. Menjalankan Project Secara Lokal

### A. Persyaratan
Pastikan perangkat sudah memiliki:
- PHP 8.1 atau lebih baru.
- Composer.
- Node.js dan npm.
- PostgreSQL.

### B. Menjalankan Backend

Masuk ke direktori backend:

```bash
cd backend
```

Install dependency:

```bash
composer install
```

Salin file konfigurasi:

```bash
cp .env.example .env
```

Buat application key:

```bash
php artisan key:generate
```

Atur konfigurasi database pada file `.env`:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=chipshop
DB_USERNAME=postgres
DB_PASSWORD=
```

Sesuaikan username dan password dengan konfigurasi PostgreSQL lokal.

Jalankan migration dan seeder:

```bash
php artisan migrate --seed
```

Buat symbolic link untuk penyimpanan gambar produk:

```bash
php artisan storage:link
```

Jalankan backend:

```bash
php artisan serve
```

Backend berjalan pada:

```text
http://127.0.0.1:8000
```

### C. Menjalankan Frontend

Buka terminal baru dan masuk ke direktori frontend:

```bash
cd frontend
```

Install dependency:

```bash
npm install
```

Buat file `.env` dan tambahkan konfigurasi API:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Jalankan frontend:

```bash
npm run dev
```

Frontend berjalan pada alamat yang ditampilkan oleh Vite, umumnya:

```text
http://localhost:5173
```

## 4. Dokumentasi Endpoint API

Base URL:

```text
http://127.0.0.1:8000/api
```

### Authentication

| Method | Endpoint | Keterangan | Akses |
|---|---|---|---|
| POST | `/auth/register` | Registrasi customer | Public |
| POST | `/auth/login` | Login pengguna | Public |
| POST | `/auth/logout` | Logout pengguna | Bearer Token |
| GET | `/auth/me` | Mendapatkan data pengguna login | Bearer Token |

Contoh request login:

```json
{
  "email": "customer@example.com",
  "password": "password"
}
```

Contoh response:

```json
{
  "message": "Login berhasil",
  "user": {
    "id": 1,
    "name": "Customer",
    "email": "customer@example.com",
    "role": "customer"
  },
  "token": "your-access-token"
}
```

### Products

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/products` | Mendapatkan seluruh produk |
| GET | `/products/{id}` | Mendapatkan detail produk |
| POST | `/products` | Menambahkan produk |
| PUT | `/products/{id}` | Memperbarui produk |
| DELETE | `/products/{id}` | Menghapus produk |

Endpoint pengelolaan produk digunakan oleh Admin sesuai konfigurasi akses aplikasi.

Contoh response produk:

```json
{
  "data": [
    {
      "id": 1,
      "name": "Espresso",
      "price": 25000,
      "description": "Classic coffee",
      "image": "products/espresso.jpg"
    }
  ]
}
```

### Categories

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/categories` | Mendapatkan daftar kategori |

### Orders

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/orders` | Mendapatkan daftar pesanan |
| GET | `/orders/{order}` | Mendapatkan detail pesanan |
| POST | `/orders` | Membuat pesanan baru |

Contoh request checkout:

```json
{
  "customer_name": "Customer",
  "customer_email": "customer@example.com",
  "customer_phone": "081234567890",
  "shipping_address": "Bandung",
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    }
  ]
}
```

Contoh response:

```json
{
  "message": "Order berhasil dibuat",
  "data": {
    "id": 1,
    "customer_name": "Customer",
    "status": "pending"
  }
}
```

### Authentication Header

Endpoint yang membutuhkan autentikasi menggunakan header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

**Catatan:** Contoh response di atas merupakan ilustrasi format dokumentasi. Sesuaikan nama field dan struktur response dengan hasil aktual API.

## 5. Known Limitations

Beberapa bagian yang masih memiliki keterbatasan:

1. **Payment Gateway:** Integrasi pembayaran online belum tersedia. Proses checkout belum terhubung dengan payment gateway.
2. **Order Confirmation:** Informasi konfirmasi pesanan menggunakan state navigasi frontend sehingga tidak dipertahankan ketika halaman di-refresh.
3. **Order Access Control:** Endpoint daftar dan detail pesanan masih perlu penyempurnaan pembatasan akses berdasarkan role dan kepemilikan pesanan.
4. **Testing:** Pengujian otomatis untuk seluruh fitur dan endpoint belum diterapkan secara menyeluruh.
5. **Deployment:** Aplikasi masih difokuskan pada penggunaan lokal dan belum dikonfigurasi untuk production deployment.

---

**ChipCoffee Shop**  
Developed as a web application project using Laravel and React.js.