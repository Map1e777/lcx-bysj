const jwt = require('jsonwebtoken')
const { app } = require('../config')

const JWT_SECRET = process.env.JWT_SECRET || 'cq_smart_tourism_2026'

const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: '未登录或令牌缺失', data: null })
  }

  try {
    const token = header.slice(7)
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch (err) {
    return res.status(401).json({ code: 401, message: '令牌无效或已过期', data: null })
  }
}

module.exports = { authMiddleware, JWT_SECRET }
