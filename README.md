# CRUD Data Mahasiswa - REST API

Aplikasi CRUD data mahasiswa menggunakan Python Flask, REST API, SQLite, HTML, CSS, dan Bootstrap.

## Fitur
- Create: menambahkan data mahasiswa.
- Read: menampilkan seluruh data mahasiswa.
- Update: mengubah data mahasiswa.
- Delete: menghapus data mahasiswa.
- Validasi field dan NIM unik.
- Database SQLite dibuat otomatis.

## Instalasi dan menjalankan
```bash
python -m venv venv
```

Windows:
```bash
venv\Scripts\activate
```

Install dependency:
```bash
pip install -r requirements.txt
```

Jalankan aplikasi:
```bash
python app.py
```

Buka browser: http://127.0.0.1:5000

## Endpoint REST API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/mahasiswa` | Menampilkan semua data |
| POST | `/api/mahasiswa` | Menambah data |
| PUT | `/api/mahasiswa/<id>` | Mengubah data |
| DELETE | `/api/mahasiswa/<id>` | Menghapus data |
| GET | `/api/health` | Mengecek status API |

Contoh body JSON untuk POST/PUT:
```json
{
  "nim": "2024520033",
  "nama": "Mohammad Efendi",
  "prodi": "Informatika",
  "email": "efendi@example.com"
}
```

## Teknologi
Python, Flask, SQLite, JavaScript Fetch API, Bootstrap 5.
