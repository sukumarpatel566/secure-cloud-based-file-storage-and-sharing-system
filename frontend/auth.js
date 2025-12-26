const API = "http://localhost:5000/api/auth"

function togglePassword() {
  const p = document.getElementById("password")
  p.type = p.type === "password" ? "text" : "password"
}

async function register() {
  const email = document.getElementById("email").value
  const password = document.getElementById("password").value

  const res = await fetch(API + "/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })

  const data = await res.json()
  document.getElementById("msg").innerText = data.message

  if (data.message === "Registered") {
    setTimeout(() => location.href = "login.html", 1200)
  }
}

async function googleLogin(response) {
  await fetch(API + "/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: response.credential })
  })
  location.href = "dashboard.html"
}
