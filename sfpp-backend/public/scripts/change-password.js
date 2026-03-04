const token = localStorage.getItem("sms_token");
const userRaw = localStorage.getItem("sms_user");
const mustChangePassword = localStorage.getItem("sms_must_change_password") === "true";
const messageEl = document.getElementById("message");
const form = document.getElementById("changePasswordForm");

if (!token || !userRaw || !mustChangePassword) {
  window.location.href = "/login.html";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  messageEl.textContent = "";

  const currentPassword = document.getElementById("currentPassword").value;
  const newPassword = document.getElementById("newPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (newPassword !== confirmPassword) {
    messageEl.textContent = "New passwords do not match";
    return;
  }

  try {
    const response = await fetch("/api/auth/first-login/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload?.error?.message || "Failed to update password");
    }

    localStorage.setItem("sms_token", payload.data.accessToken);
    localStorage.setItem("sms_user", JSON.stringify(payload.data.user));
    localStorage.setItem("sms_must_change_password", "false");
    messageEl.textContent = "Password updated. Please login again.";
    messageEl.className = "success";
    setTimeout(() => {
      localStorage.removeItem("sms_token");
      localStorage.removeItem("sms_user");
      localStorage.removeItem("sms_must_change_password");
      window.location.href = "/login.html";
    }, 900);
  } catch (error) {
    messageEl.textContent = error.message;
    messageEl.className = "error";
  }
});
