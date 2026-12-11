const app = require("./app")

const PUERTO = 3000

app.listen(PUERTO, () => {
  console.log("servidor arriba en el puerto " + PUERTO)
})
