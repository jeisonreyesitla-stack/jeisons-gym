function mostrarRegistro() {
  document.getElementById("panelLogin").style.display = "none"
  document.getElementById("panelRegistro").style.display = "block"
}

function mostrarLogin() {
  document.getElementById("panelRegistro").style.display = "none"
  document.getElementById("panelLogin").style.display = "block"
}

async function hacerLogin() {
  const usuario = document.getElementById("loginUsuario").value
  const clave = document.getElementById("loginClave").value

  const resp = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, clave })
  })
  const datos = await resp.json()

  if (!resp.ok) {
    document.getElementById("errorLogin").innerText = datos.error
    return
  }

  localStorage.setItem("usuarioId", datos.id)
  localStorage.setItem("usuarioNombre", datos.nombre)
  localStorage.setItem("usuarioRol", datos.rol)

  if (datos.rol === "admin") {
    window.location.href = "admin.html"
  } else {
    window.location.href = "cliente.html"
  }
}

async function hacerRegistro() {
  const nombre = document.getElementById("regNombre").value
  const usuario = document.getElementById("regUsuario").value
  const clave = document.getElementById("regClave").value

  const resp = await fetch("/api/registro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, usuario, clave })
  })
  const datos = await resp.json()

  if (!resp.ok) {
    document.getElementById("errorRegistro").innerText = datos.error
    return
  }

  localStorage.setItem("usuarioId", datos.id)
  localStorage.setItem("usuarioNombre", datos.nombre)
  localStorage.setItem("usuarioRol", datos.rol)
  window.location.href = "cliente.html"
}
