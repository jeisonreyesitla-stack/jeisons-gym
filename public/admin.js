const usuarioId = Number(localStorage.getItem("usuarioId"))
const usuarioNombre = localStorage.getItem("usuarioNombre")
const usuarioRol = localStorage.getItem("usuarioRol")

if (!usuarioId || usuarioRol !== "admin") {
  window.location.href = "login.html"
}

document.getElementById("nombreUsuario").innerText = usuarioNombre

function salir() {
  localStorage.clear()
  window.location.href = "login.html"
}

let listaUsuarios = []
let turnoEditando = null

async function cargarUsuarios() {
  const resp = await fetch("/api/usuarios")
  listaUsuarios = await resp.json()
}

function nombrePorId(id) {
  const u = listaUsuarios.find(u => u.id === id)
  return u ? u.nombre : "desconocido"
}

async function cargarTurnos() {
  await cargarUsuarios()
  const resp = await fetch("/api/turnos")
  const turnos = await resp.json()

  const tabla = document.getElementById("tablaTurnos")
  tabla.innerHTML = "<tr><th>Clase</th><th>Dia</th><th>Hora</th><th>Cupo</th><th>Anotados</th><th>Accion</th></tr>"

  turnos.forEach(t => {
    const fila = document.createElement("tr")
    const nombres = t.reservados.map(id => nombrePorId(id)).join(", ")

    fila.innerHTML = "<td>" + t.clase + "</td><td>" + t.dia + "</td><td>" + t.hora + "</td><td>" + t.reservados.length + "/" + t.cupoMax + "</td><td>" + (nombres || "-") + "</td><td><button class=\"btn-editar\" onclick=\"editarTurno(" + t.id + ", '" + t.clase + "', '" + t.dia + "', '" + t.hora + "', " + t.cupoMax + ")\">Editar</button> <button class=\"btn-borrar\" onclick=\"borrarTurno(" + t.id + ")\">Borrar</button></td>"
    tabla.appendChild(fila)
  })
}

function editarTurno(id, clase, dia, hora, cupoMax) {
  turnoEditando = id
  document.getElementById("nuevaClase").value = clase
  document.getElementById("nuevoDia").value = dia
  document.getElementById("nuevaHora").value = hora
  document.getElementById("nuevoCupo").value = cupoMax
  document.getElementById("botonGuardar").innerText = "Guardar cambios"
}

function cancelarEdicion() {
  turnoEditando = null
  document.getElementById("nuevoDia").value = ""
  document.getElementById("nuevaHora").value = ""
  document.getElementById("nuevoCupo").value = ""
  document.getElementById("botonGuardar").innerText = "Agregar turno"
}

async function crearTurno() {
  // creo que esto deberia ir en una funcion aparte para validar pero bueno, queda asi
  const clase = document.getElementById("nuevaClase").value
  const dia = document.getElementById("nuevoDia").value
  const hora = document.getElementById("nuevaHora").value
  const cupoMax = Number(document.getElementById("nuevoCupo").value)

  if (!dia) {
    alert("llena todos los campos")
    return
  }
  if (!hora) {
    alert("llena todos los campos")
    return
  }
  if (!cupoMax) {
    alert("llena todos los campos")
    return
  }

  if (turnoEditando) {
    await fetch("/api/turnos/" + turnoEditando, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clase, dia, hora, cupoMax })
    })
  } else {
    await fetch("/api/turnos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clase, dia, hora, cupoMax })
    })
  }

  cancelarEdicion()
  cargarTurnos()
}

async function borrarTurno(id) {
  await fetch("/api/turnos/" + id, { method: "DELETE" })
  cargarTurnos()
}

cargarTurnos()




