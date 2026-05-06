const { app } = require('../config')
const mockService = require('./mockDataService')

module.exports = app.dataSource === 'mysql'
  ? require('./mysqlDataService')
  : mockService
