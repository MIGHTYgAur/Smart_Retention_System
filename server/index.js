import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.routes.js'
import topicsRoutes from './routes/topics.routes.js'
import attemptsRoutes from './routes/attempts.routes.js'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

// health check
app.get('/', (req, res) => {
    res.json({ status: 'ok' })
})

app.use('/auth', authRoutes)
app.use('/topics', topicsRoutes)
app.use('/attempts', attemptsRoutes)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
