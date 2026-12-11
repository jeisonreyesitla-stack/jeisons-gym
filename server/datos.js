const fs = require("fs")
const path = require("path")

const archivoDatos = path.join(__dirname, "data", "datos.json")

function leerDatos() {
  let contenido = fs.readFileSync(archivoDatos, "utf8")
  if (contenido.charCodeAt(0) === 0xFEFF) {
    contenido = contenido.slice(1)
  }
  return JSON.parse(contenido)
}

function guardarDatos(datos) {
  fs.writeFileSync(archivoDatos, JSON.stringify(datos, null, 2))
  // guardar con bd de verdad en vez de json, por ahora asi funciona
}

module.exports = { leerDatos, guardarDatos, archivoDatos }

