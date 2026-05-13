const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { JWT_SECRET, authMiddleware } = require('../middleware/auth')
const { success } = require('../utils/respond')
const { app: appConfig } = require('../config')

const router = express.Router()

// ---- Mock 模式：内存存储 ----
const mockUsers = []

const findMockUser = (username) => mockUsers.find((u) => u.username === username)

const createMockUser = async (username, password, role) => {
  const hash = await bcrypt.hash(password, 10)
  const user = { id: mockUsers.length + 1, username, password: hash, role, createdAt: new Date().toISOString() }
  mockUsers.push(user)
  return user
}

// ---- MySQL 模式 ----
let query
try {
  query = require('../db/pool').query
} catch (e) {
  // pool not available in mock mode
}

const findDbUser = async (username) => {
  const rows = await query('SELECT * FROM sys_user WHERE username = ?', [username])
  return rows[0] || null
}

const createDbUser = async (username, password, role) => {
  const hash = await bcrypt.hash(password, 10)
  const [result] = await require('../db/pool').getPool().execute(
    'INSERT INTO sys_user (username, password, role) VALUES (?, ?, ?)',
    [username, hash, role]
  )
  return { id: result.insertId, username, role }
}

// ---- 统一接口 ----
const findUser = (username) => {
  return appConfig.dataSource === 'mysql' ? findDbUser(username) : Promise.resolve(findMockUser(username))
}

const createUser = (username, password, role) => {
  return appConfig.dataSource === 'mysql' ? createDbUser(username, password, role) : createMockUser(username, password, role)
}

const signToken = (user) => {
  return jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
}

// ---- 路由 ----
router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      return res.status(400).json({ code: 400, message: '用户名和密码不能为空', data: null })
    }
    if (username.length < 2 || password.length < 6) {
      return res.status(400).json({ code: 400, message: '用户名至少2位，密码至少6位', data: null })
    }

    const existing = await findUser(username)
    if (existing) {
      return res.status(409).json({ code: 409, message: '用户名已存在', data: null })
    }

    const user = await createUser(username, password, 'admin')
    const token = signToken(user)
    res.json(success({ token, username: user.username, role: user.role }))
  } catch (err) {
    next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      return res.status(400).json({ code: 400, message: '用户名和密码不能为空', data: null })
    }

    const user = await findUser(username)
    if (!user) {
      return res.status(401).json({ code: 401, message: '用户名或密码错误', data: null })
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return res.status(401).json({ code: 401, message: '用户名或密码错误', data: null })
    }

    const token = signToken(user)
    res.json(success({ token, username: user.username, role: user.role }))
  } catch (err) {
    next(err)
  }
})

router.get('/profile', authMiddleware, async (req, res) => {
  res.json(success({ id: req.user.id, username: req.user.username, role: req.user.role }))
})

module.exports = router
