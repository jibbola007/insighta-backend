const express = require('express')
const cors = require('cors')

const app = express()

// ✅ Middleware (put this BEFORE routes)
app.use(cors())
app.use(express.json())

// ✅ Routes
const profileRoutes = require('./src/routes/profile.routes')
app.use('/api/profiles', profileRoutes)

// ✅ Health check (optional but good for Railway)
app.get('/', (req, res) => {
  res.json({ status: "API running" })
})

// ✅ PORT (VERY IMPORTANT for Railway)
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})