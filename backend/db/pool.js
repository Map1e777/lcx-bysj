const mysql = require('mysql2/promise')
const { db } = require('../config')

let pool

const getPool = () => {
  if (!pool) {
    pool = mysql.createPool(db)
  }
  return pool
}

const query = async (sql, params = []) => {
  const [rows] = await getPool().execute(sql, params)
  return rows
}

const testConnection = async () => {
  const connection = await getPool().getConnection()
  try {
    await connection.ping()
  } finally {
    connection.release()
  }
}

module.exports = {
  getPool,
  query,
  testConnection
}

