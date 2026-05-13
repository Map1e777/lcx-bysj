const express = require('express')
const cors = require('cors')
const routes = require('./routes')
const authRoutes = require('./routes/auth')
const { authMiddleware } = require('./middleware/auth')
const { app: appConfig } = require('./config')
const { testConnection } = require('./db/pool')

const server = express()
const PORT = appConfig.port
const HOST = appConfig.host

server.use(cors())
server.use(express.json())

server.get('/health', (req, res) => {
  res.json({ ok: true, dataSource: appConfig.dataSource, timestamp: Date.now() })
})

server.use('/api/auth', authRoutes)
server.use('/api', authMiddleware, routes)

server.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({
    code: 500,
    message: error.message || 'server error',
    data: null
  })
})

const bootstrap = async () => {
  if (appConfig.dataSource === 'mysql') {
    await testConnection()
    console.log('MySQL connection established.')
  } else {
    console.log('Using mock data source.')
  }

  server.listen(PORT, HOST, () => {
    console.log(`CQ smart tourism backend running at http://${HOST}:${PORT}`)
  })
}

bootstrap().catch((error) => {
  console.error('Failed to start backend:', error.message)
  process.exit(1)
})
