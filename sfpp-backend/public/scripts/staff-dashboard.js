const token = localStorage.getItem("sms_token");
const user = JSON.parse(localStorage.getItem("sms_user") || "{}");

if (!token || user.role !== "STAFF") {
  window.location.href = "/login.html";
}

const facultyForm = document.getElementById("facultyForm");
const studentForm = document.getElementById("studentForm");
const facultyMsg = document.getElementById("facultyMsg");
const studentMsg = document.getElementById("studentMsg");
const recordsBody = document.getElementById("recordsBody");
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("sms_token");
  localStorage.removeItem("sms_user");
  localStorage.removeItem("sms_must_change_password");
  window.location.href = "/login.html";
});

async function callApi(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (response.status === 204) return null;
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error?.message || "Request failed");
  }
  return payload;
}

function renderRows(rows) {
  recordsBody.innerHTML = "";
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${row.name}</td>
      <td>${row.email}</td>
      <td>${row.role}</td>
      <td>${row.group || "-"}</td>
      <td>${row.status}</td>
      <td>
        <button data-action="toggle" data-id="${row.id}" style="width:auto;padding:6px 8px;">
          ${row.status === "ACTIVE" ? "Deactivate" : "Activate"}
        </button>
        <button data-action="delete" data-id="${row.id}" style="width:auto;padding:6px 8px;background:#b91c1c;">
          Delete
        </button>
      </td>
    `;
    recordsBody.appendChild(tr);
  });
}

async function loadRecords() {
  const payload = await callApi("/api/accounts");
  renderRows(payload.data || []);
}

facultyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  facultyMsg.textContent = "";
  const name = document.getElementById("facultyName").value.trim();
  if (!name) return;

  try {
    const payload = await callApi("/api/accounts/faculty", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    facultyMsg.className = "success";
    facultyMsg.textContent = `Created ${payload.data.email}, default password: ${payload.data.defaultPassword}`;
    facultyForm.reset();
    await loadRecords();
  } catch (error) {
    facultyMsg.className = "error";
    facultyMsg.textContent = error.message;
  }
});

studentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  studentMsg.textContent = "";
  const name = document.getElementById("studentName").value.trim();
  const group = document.getElementById("studentGroup").value;
  if (!name) return;

  try {
    const payload = await callApi("/api/accounts/student", {
      method: "POST",
      body: JSON.stringify({ name, group }),
    });
    studentMsg.className = "success";
    studentMsg.textContent = `Created ${payload.data.email}, default password: ${payload.data.defaultPassword}`;
    studentForm.reset();
    await loadRecords();
  } catch (error) {
    studentMsg.className = "error";
    studentMsg.textContent = error.message;
  }
});

recordsBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  if (!id || !action) return;

  try {
    if (action === "toggle") {
      const currentStatus = button.textContent.includes("Deactivate") ? "INACTIVE" : "ACTIVE";
      await callApi(`/api/accounts/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: currentStatus }),
      });
    }
    if (action === "delete") {
      await callApi(`/api/accounts/${id}`, { method: "DELETE" });
    }
    await loadRecords();
  } catch (error) {
    alert(error.message);
  }
});

loadRecords().catch((error) => {
  alert(error.message);
});
