require('dotenv').config()

module.exports = {
  app: {
    port: Number(process.env.PORT || 3000),
    host: process.env.HOST || '127.0.0.1',
    dataSource: process.env.DATA_SOURCE || 'mock'
  },
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || 'cq_smart_tourism',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    queueLimit: 0,
    charset: 'utf8mb4'
  }
}

