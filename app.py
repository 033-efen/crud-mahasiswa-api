from flask import Flask, jsonify, request, render_template
import sqlite3
from pathlib import Path

app = Flask(__name__)
DB_PATH = Path(__file__).with_name("mahasiswa.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS mahasiswa (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nim TEXT NOT NULL UNIQUE,
                nama TEXT NOT NULL,
                prodi TEXT NOT NULL,
                email TEXT NOT NULL
            )
        """)

@app.get("/")
def home():
    return render_template("index.html")

# REST API: READ
@app.get("/api/mahasiswa")
def get_mahasiswa():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM mahasiswa ORDER BY id DESC").fetchall()
    return jsonify([dict(row) for row in rows])

# REST API: CREATE
@app.post("/api/mahasiswa")
def create_mahasiswa():
    data = request.get_json(silent=True) or {}
    required = ["nim", "nama", "prodi", "email"]
    if any(not str(data.get(key, "")).strip() for key in required):
        return jsonify({"message": "Semua field wajib diisi"}), 400
    try:
        with get_db() as conn:
            cursor = conn.execute(
                "INSERT INTO mahasiswa (nim, nama, prodi, email) VALUES (?, ?, ?, ?)",
                tuple(data[key].strip() for key in required)
            )
            row = conn.execute("SELECT * FROM mahasiswa WHERE id = ?", (cursor.lastrowid,)).fetchone()
        return jsonify(dict(row)), 201
    except sqlite3.IntegrityError:
        return jsonify({"message": "NIM sudah terdaftar"}), 409

# REST API: UPDATE
@app.put("/api/mahasiswa/<int:mahasiswa_id>")
def update_mahasiswa(mahasiswa_id):
    data = request.get_json(silent=True) or {}
    required = ["nim", "nama", "prodi", "email"]
    if any(not str(data.get(key, "")).strip() for key in required):
        return jsonify({"message": "Semua field wajib diisi"}), 400
    try:
        with get_db() as conn:
            cursor = conn.execute(
                "UPDATE mahasiswa SET nim=?, nama=?, prodi=?, email=? WHERE id=?",
                (*[data[key].strip() for key in required], mahasiswa_id)
            )
            if cursor.rowcount == 0:
                return jsonify({"message": "Data mahasiswa tidak ditemukan"}), 404
            row = conn.execute("SELECT * FROM mahasiswa WHERE id=?", (mahasiswa_id,)).fetchone()
        return jsonify(dict(row))
    except sqlite3.IntegrityError:
        return jsonify({"message": "NIM sudah digunakan mahasiswa lain"}), 409

# REST API: DELETE
@app.delete("/api/mahasiswa/<int:mahasiswa_id>")
def delete_mahasiswa(mahasiswa_id):
    with get_db() as conn:
        cursor = conn.execute("DELETE FROM mahasiswa WHERE id=?", (mahasiswa_id,))
    if cursor.rowcount == 0:
        return jsonify({"message": "Data mahasiswa tidak ditemukan"}), 404
    return jsonify({"message": "Data mahasiswa berhasil dihapus"})

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "message": "Mahasiswa API aktif"})

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
