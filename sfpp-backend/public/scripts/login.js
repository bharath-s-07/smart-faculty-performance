const messageEl = document.getElementById("message");
const form = document.getElementById("loginForm");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  messageEl.textContent = "";

  const email = document.getElementById("identifier").value.trim().toLowerCase();
  const password = document.getElementById("password").value;

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload?.error?.message || "Login failed");
    }

    const data = payload.data;
    localStorage.setItem("sms_token", data.accessToken);
    localStorage.setItem("sms_user", JSON.stringify(data.user));
    localStorage.setItem("sms_must_change_password", String(Boolean(data.mustChangePassword)));

    if (data.redirectTo) {
      window.location.href = data.redirectTo;
      return;
    }

    messageEl.textContent = `Login successful as ${data.user.role}.`;
    messageEl.className = "success";
  } catch (error) {
    messageEl.textContent = error.message;
    messageEl.className = "error";
  }
});
