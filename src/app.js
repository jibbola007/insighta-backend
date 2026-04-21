const express = require('express')
const cors = require('cors')

const app = express()

app.use(cors({ origin: "*" }))
app.use(express.json())

// routes
app.use('/api/profiles', require('./routes/profile.routes'))

module.exports = app