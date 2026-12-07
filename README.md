# Ruang Belajar Digital – Friska Triana Zahra

Website multi-halaman: beranda, perkenalan, materi (empat keterampilan), teknologi, aktivitas, glosarium, dan dosen.
Tema terang dan gelap dengan aksen pink. Pembuka (intro) muncul setiap kali beranda dibuka.

## Isi folder

```
rbd-website/
├── index.html          Beranda + pembuka
├── tentang.html        Perkenalan dan tentang pembuat (IG dan TikTok)
├── materi.html         Daftar materi
├── menyimak.html       Materi, latihan, dan kuis mini
├── berbicara.html
├── membaca.html
├── menulis.html
├── teknologi.html      Pencarian dan filter tag
├── aktivitas.html      Pencarian dan filter tag
├── glosarium.html      Pencarian dan filter tag
├── dosen.html          Daftar dosen (menunggu data)
├── robots.txt
├── sitemap.xml
├── css/style.css       Tampilan, tema gelap dan terang, animasi
├── js/app.js           Logika: tema, pembuka, transisi, kuis, checklist, pencarian
└── assets/
    ├── favicon.svg
    └── images/         Ilustrasi empat keterampilan
```

## Upload ke hosting

Unggah **seluruh isi folder** ke folder utama domain (`public_html`), jangan ke dalam subfolder.
Pastikan struktur foldernya tetap sama, termasuk `css`, `js`, dan `assets`.

## Video pembuka (opsional)

Pembuka memakai animasi bawaan. Kalau Anda punya video sendiri yang sudah berhak dipakai, simpan sebagai
`assets/intro.mp4` (format MP4, disarankan 1280×720 atau lebih kecil, durasi 3–6 detik, ukuran di bawah 3 MB).
Website akan otomatis memakai video itu dan menutupnya dengan transisi pink. Video diputar tanpa suara.
Jika file tidak ada, animasi bawaan yang tampil.

## Mengisi data dosen

Buka `dosen.html`, lalu tambahkan kartu dosen mengikuti contoh di bawah ini di dalam `<div class="cards">`:

```html
<article class="card dosen-card filterable" data-tags="linguistik morfologi">
  <div class="dosen-photo"><span aria-hidden="true">N</span></div>
  <h3>Nama Lengkap, S.Pd., M.Pd.</h3>
  <p class="dosen-bidang">Linguistik</p>
  <ul class="dosen-matkul"><li>Morfologi</li><li>Sintaksis</li></ul>
  <div class="tags">
    <button class="tag-btn" type="button" data-tag="linguistik">#linguistik</button>
  </div>
</article>
```

Jika `dosen.html` sudah memiliki kartu, ganti bagian `empty-state` dengan kartu-kartu itu.

## Catatan

- Progres belajar disimpan di browser pengunjung.
- Font Playfair Display dimuat dari Google Fonts, sehingga butuh koneksi internet.
- Domain: `https://friskatrianazahra.my.id`. Jika domain berubah, cari dan ganti alamat itu di semua file HTML, `robots.txt`, dan `sitemap.xml`.
