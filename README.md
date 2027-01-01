# Dayfolk · Kenanga

Life sim 3D berbasis Dayfolk, Three.js, Vite dan WebGL 2. Gunakan Node 24, npm ci, npm run dev. Untuk Vercel gunakan npm run build dan direktori dist. Semua aset masuk ke index.html.

Gerak dengan W ↑, A ←, S ↓, D →. Tahan Shift kiri untuk berlari.

## Coba dua pilihan hidup

1. Buat karakter. Di karpet kuning tekan E atau tombol Keluar. Berjalan ke kanan dengan D, → atau joystick sampai muncul Warung Sari. Masuk dan dekati meja. Seret kamera untuk berputar.
2. Ambil shift, belajar sekali, lalu daftar Bisnis. Tekan P atau ikon ponsel dan maju ke agenda. Untuk Teknik perlu dua latihan.
3. Pilih kerja untuk menerima Rp60.000 atau batalkan shift dan jawab soal ujian. Relasi 2 memungkinkan tukar jam. Cek jurnal, simpan dan keluar. Pilih Lanjutkan untuk membuka slot yang sama.
4. Untuk pesanan RW, selesaikan shift dan ngobrol sampai relasi 2, pelajari resep, lalu buka usaha melalui meja Bu Sari. Terima pesanan, belanja 30 porsi dan pilih cara kirim. Pulihkan energi di rumah jika perlu.

## Verifikasi

Jalankan npm test untuk simulasi termasuk fixture pesanan RW. Setelah build, jalankan python -m http.server 4173 --directory dist dan python smoke.py di terminal lain dengan Playwright dan Chromium terpasang. Tes menggunakan profil terpisah. Simpanan IndexedDB terikat origin dan browser. Gunakan satu tab per slot.

## Peta dan aset

Tekan M atau ketuk minimap untuk melihat 17 lokasi. Pilih lokasi untuk menandainya, lalu ketuk lagi untuk menghapus. Panah oranye menunjukkan arah tujuan di luar minimap. P membuka jurnal dan Galeri Kenanga. Folder art menyimpan 24 WebP dari deployment Kenanga sebelumnya, termasuk 12 lembar ilustrasi, delapan tekstur dan empat ilustrasi utama.

Di jalan tekan V untuk memilih sepeda, motor, atau mobil. Gunakan kontrol gerak biasa dan turun dengan E atau V sebelum memasuki toko. Kendaraan tersedia gratis dan hanya dapat digunakan di jalan. Empat simpang menghubungkan Jl. Melati dan Jl. Kenanga. Buka M untuk mencari lokasi atau memilih kategori. Peta besar memberi panduan skematis dan bisa digeser. Penanda di minimap selalu mengacu pada koordinat dunia.

Aktivitas berdurasi menjalankan animasi sesudah transaksi disimpan. Makan, minum, membaca, tidur dan joging memakai pose tersendiri. Pekerjaan lain menggunakan gerakan tangan bersama. Taman tetap berada di luar ruangan.
