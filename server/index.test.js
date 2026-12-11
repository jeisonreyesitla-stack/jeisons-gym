const request = require("supertest")
const fs = require("fs")
const path = require("path")
const app = require("../server/app")

const archivoDatos = path.join(__dirname, "..", "server", "data", "datos.json")
let datosOriginales

beforeEach(() => {
  datosOriginales = fs.readFileSync(archivoDatos, "utf8")
})

afterEach(() => {
  fs.writeFileSync(archivoDatos, datosOriginales)
})

test("no se puede registrar con campos vacios", async () => {
  const resp = await request(app).post("/api/registro").send({ nombre: "", usuario: "", clave: "" })
  expect(resp.status).toBe(400)
})

test("login con usuario y clave correcta funciona", async () => {
  const resp = await request(app).post("/api/login").send({ usuario: "kelvin21", clave: "Kelvin2024!" })
  expect(resp.status).toBe(200)
  expect(resp.body.rol).toBe("cliente")
})

test("login con clave mala no deja pasar", async () => {
  const resp = await request(app).post("/api/login").send({ usuario: "kelvin21", clave: "clavefalsa" })
  expect(resp.status).toBe(401)
})

test("se puede ver la lista de turnos", async () => {
  const resp = await request(app).get("/api/turnos")
  expect(resp.status).toBe(200)
  expect(Array.isArray(resp.body)).toBe(true)
})

test("reservar un turno que existe funciona", async () => {
  const resp = await request(app).post("/api/reservar").send({ turnoId: 1, usuarioId: 2 })
  expect(resp.status).toBe(200)
})

test("no se puede reservar el mismo turno dos veces", async () => {
  await request(app).post("/api/reservar").send({ turnoId: 1, usuarioId: 2 })
  const resp = await request(app).post("/api/reservar").send({ turnoId: 1, usuarioId: 2 })
  expect(resp.status).toBe(400)
})

test("no se puede reservar un turno que no existe", async () => {
  const resp = await request(app).post("/api/reservar").send({ turnoId: 999, usuarioId: 2 })
  expect(resp.status).toBe(404)
})

