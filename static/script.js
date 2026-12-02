const API = "/api/mahasiswa";
const form = document.getElementById("student-form");
const notice = document.getElementById("notice");

function showNotice(message, type = "success") {
  notice.className = `mt-3 small text-${type}`;
  notice.textContent = message;
}
async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const result = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(result.message || "Terjadi kesalahan");
  return result;
}
async function checkApi() {
  try {
    const result = await apiRequest("/api/health");
    document.getElementById("api-status").textContent = `● ${result.message}`;
    document.getElementById("api-status").className = "small text-success mt-1";
  } catch {
    document.getElementById("api-status").textContent = "● API tidak terhubung";
    document.getElementById("api-status").className = "small text-danger mt-1";
  }
}
async function loadStudents() {
  const tbody = document.getElementById("student-list");
  try {
    const students = await apiRequest(API);
    tbody.innerHTML = "";
    if (!students.length) tbody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary py-4">Belum ada data mahasiswa.</td></tr>';
    students.forEach(s => {
      const tr = document.createElement("tr");
      [s.nim, s.nama, s.prodi, s.email].forEach(value => {
        const td = document.createElement("td");
        td.textContent = value;
        tr.appendChild(td);
      });
      const actions = document.createElement("td");
      actions.innerHTML = `<button class="action-btn edit-btn" onclick="editStudent(${s.id})">Edit</button><button class="action-btn delete-btn" onclick="deleteStudent(${s.id})">Hapus</button>`;
      tr.appendChild(actions);
      tbody.appendChild(tr);
    });
    document.getElementById("total").textContent = `Total: ${students.length} mahasiswa`;
  } catch (error) { showNotice(error.message, "danger"); }
}
function getFormData() {
  return Object.fromEntries(["nim", "nama", "prodi", "email"].map(id => [id, document.getElementById(id).value.trim()]));
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  const id = document.getElementById("student-id").value;
  try {
    await apiRequest(id ? `${API}/${id}` : API, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(getFormData())
    });
    showNotice(id ? "Data berhasil diperbarui." : "Data berhasil ditambahkan.");
    resetForm();
    loadStudents();
  } catch (error) { showNotice(error.message, "danger"); }
});
async function editStudent(id) {
  try {
    const students = await apiRequest(API);
    const student = students.find(item => item.id === id);
    if (!student) return;
    document.getElementById("student-id").value = student.id;
    ["nim", "nama", "prodi", "email"].forEach(key => document.getElementById(key).value = student[key]);
    document.getElementById("form-title").textContent = "Edit Mahasiswa";
    document.getElementById("submit-btn").textContent = "Simpan Perubahan";
    document.getElementById("cancel-btn").classList.remove("d-none");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) { showNotice(error.message, "danger"); }
}
async function deleteStudent(id) {
  if (!confirm("Yakin ingin menghapus data mahasiswa ini?")) return;
  try {
    const result = await apiRequest(`${API}/${id}`, { method: "DELETE" });
    showNotice(result.message);
    loadStudents();
  } catch (error) { showNotice(error.message, "danger"); }
}
function resetForm() {
  form.reset();
  document.getElementById("student-id").value = "";
  document.getElementById("form-title").textContent = "Tambah Mahasiswa";
  document.getElementById("submit-btn").textContent = "Simpan Data";
  document.getElementById("cancel-btn").classList.add("d-none");
}
document.getElementById("cancel-btn").addEventListener("click", resetForm);
checkApi();
loadStudents();
