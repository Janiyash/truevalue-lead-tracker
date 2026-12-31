import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { leadsRouter } from './routes/leads.js'
import { errorHandler, notFound } from './middleware/error.js'

const app = express()

const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
app.use(
  cors({
    origin: clientOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  }),
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/leads', leadsRouter)
app.use(notFound)
app.use(errorHandler)

const port = Number(process.env.PORT) || 4000

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`)
})
