const app = require('./app')
const pool = require('./db')

pool.connect()
  .then(() => {
    console.log('Connected to PostgreSQL')

    app.listen(process.env.PORT, () => {
      console.log(`Active port ${process.env.PORT}`)
    })
  })
  .catch(err => console.error(err))

