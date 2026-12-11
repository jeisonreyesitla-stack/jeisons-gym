const express = require("express")
const path = require("path")
const { leerDatos, guardarDatos } = require("./datos")

const app = express()

app.use(express.json())
app.use(express.static(path.join(__dirname, "..", "public")))

app.post("/api/login", (req, res) => {
  const { usuario, clave } = req.body
  const datos = leerDatos()
  const user = datos.usuarios.find(u => u.usuario === usuario && u.clave === clave)
  if (!user) {
    return res.status(401).json({ error: "usuario o clave incorrecta" })
  }
  res.json({ id: user.id, nombre: user.nombre, rol: user.rol })
})

app.post("/api/registro", (req, res) => {
  const { nombre, usuario, clave } = req.body
  if (!nombre || !usuario || !clave) {
    return res.status(400).json({ error: "faltan datos" })
  }
  const datos = leerDatos()
  const existe = datos.usuarios.find(u => u.usuario === usuario)
  if (existe) {
    return res.status(400).json({ error: "ese usuario ya existe" })
  }
  const nuevoId = datos.usuarios.length + 1
  const nuevoUsuario = { id: nuevoId, nombre, usuario, clave, rol: "cliente" }
  datos.usuarios.push(nuevoUsuario)
  guardarDatos(datos)
  res.json({ id: nuevoUsuario.id, nombre: nuevoUsuario.nombre, rol: nuevoUsuario.rol })
})

app.get("/api/turnos", (req, res) => {
  const datos = leerDatos()
  res.json(datos.turnos)
})

// antes esto lo tenia como GET, lo cambie a POST porque hacia falta mandar el body
app.post("/api/reservar", (req, res) => {
  const { turnoId, usuarioId } = req.body
  const datos = leerDatos()
  const turno = datos.turnos.find(t => t.id === turnoId)
  if (!turno) {
    return res.status(404).json({ error: "turno no encontrado" })
  }
  if (turno.reservados.includes(usuarioId)) {
    return res.status(400).json({ error: "ya estas anotado en este turno" })
  }
  if (turno.reservados.length >= turno.cupoMax) {
    return res.status(400).json({ error: "turno lleno" })
  }
  turno.reservados.push(usuarioId)
  guardarDatos(datos)
  res.json({ ok: true })
})

app.post("/api/cancelar", (req, res) => {
  const { turnoId, usuarioId } = req.body
  const datos = leerDatos()
  const turno = datos.turnos.find(t => t.id === turnoId)
  if (!turno) {
    return res.status(404).json({ error: "turno no encontrado" })
  }
  turno.reservados = turno.reservados.filter(id => id !== usuarioId)
  guardarDatos(datos)
  res.json({ ok: true })
})

app.post("/api/turnos", (req, res) => {
  const { clase, dia, hora, cupoMax } = req.body
  const datos = leerDatos()
  const nuevoId = Math.max(...datos.turnos.map(t => t.id), 0) + 1
  const nuevoTurno = { id: nuevoId, clase, dia, hora, cupoMax, reservados: [] }
  datos.turnos.push(nuevoTurno)
  guardarDatos(datos)
  res.json(nuevoTurno)
})

app.put("/api/turnos/:id", (req, res) => {
  const id = Number(req.params.id)
  const { clase, dia, hora, cupoMax } = req.body
  const datos = leerDatos()
  const turno = datos.turnos.find(t => t.id === id)
  if (!turno) {
    return res.status(404).json({ error: "turno no encontrado" })
  }
  turno.clase = clase
  turno.dia = dia
  turno.hora = hora
  turno.cupoMax = cupoMax
  guardarDatos(datos)
  res.json(turno)
})

app.delete("/api/turnos/:id", (req, res) => {
  const id = Number(req.params.id)
  const datos = leerDatos()
  datos.turnos = datos.turnos.filter(t => t.id !== id)
  guardarDatos(datos)
  res.json({ ok: true })
})

app.get("/api/usuarios", (req, res) => {
  const datos = leerDatos()
  const soloClientes = datos.usuarios.filter(u => u.rol === "cliente")
  res.json(soloClientes)
})

module.exports = app

