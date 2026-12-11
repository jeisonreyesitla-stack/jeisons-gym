const usuarioId = Number(localStorage.getItem("usuarioId"))
const usuarioNombre = localStorage.getItem("usuarioNombre")
const usuarioRol = localStorage.getItem("usuarioRol")

if (!usuarioId || usuarioRol !== "cliente") {
  window.location.href = "login.html"
}

document.getElementById("nombreUsuario").innerText = usuarioNombre

function salir() {
  localStorage.clear()
  window.location.href = "login.html"
}

async function cargarTurnos() {
  // falta agregar un filtro por dia, por ahora muestra todo junto
  const resp = await fetch("/api/turnos")
  const turnos = await resp.json()

  const tabla = document.getElementById("tablaTurnos")
  tabla.innerHTML = "<tr><th>Clase</th><th>Dia</th><th>Hora</th><th>Cupo</th><th>Accion</th></tr>"

  turnos.forEach(t => {
    const fila = document.createElement("tr")
    const cupoDisponible = t.cupoMax - t.reservados.length
    const yaAnotado = t.reservados.includes(usuarioId)

    let botonHtml = ""
    if (yaAnotado) {
      botonHtml = '<button class="btn-borrar" onclick="cancelar(' + t.id + ')">Cancelar</button>'
    } else if (cupoDisponible <= 0) {
      botonHtml = '<span class="lleno">lleno</span>'
    } else {
      botonHtml = '<button class="btn-principal" onclick="reservar(' + t.id + ')">Reservar</button>'
    }

    fila.innerHTML = "<td>" + t.clase + "</td><td>" + t.dia + "</td><td>" + t.hora + "</td><td>" + cupoDisponible + "/" + t.cupoMax + "</td><td>" + botonHtml + "</td>"
    tabla.appendChild(fila)
  })
}

async function reservar(turnoId) {
  const resp = await fetch("/api/reservar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ turnoId, usuarioId })
  })
  const datos = await resp.json()
  if (!resp.ok) {
    alert(datos.error)
    return
  }
  cargarTurnos()
}

async function cancelar(turnoId) {
  await fetch("/api/cancelar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ turnoId, usuarioId })
  })
  cargarTurnos()
}

cargarTurnos()

