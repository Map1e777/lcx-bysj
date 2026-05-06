const success = (data, message = 'ok') => ({
  code: 0,
  message,
  data
})

module.exports = {
  success
}

