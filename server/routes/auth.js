const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = 'wuhan_gis_secret_key_2024';

// 用户注册
router.post('/register', async (req, res) => {
  const { username, password, role = 'user' } = req.body;
  if (!username || !password) {
    return res.json({ code: 400, msg: '用户名和密码不能为空' });
  }
  
  const exist = await User.findOne({ where: { username } });
  if (exist) return res.json({ code: 400, msg: '用户名已存在' });

  const salt = bcrypt.genSaltSync(10);
  const hashPwd = bcrypt.hashSync(password, salt);
  
  const user = await User.create({ username, password: hashPwd, role });
  res.json({ code: 200, msg: '注册成功', data: { id: user.id, username: user.username, role: user.role } });
});

// 用户登录
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ where: { username } });
  
  if (!user) return res.json({ code: 400, msg: '用户名不存在' });
  if (!bcrypt.compareSync(password, user.password)) {
    return res.json({ code: 400, msg: '密码错误' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    code: 200,
    msg: '登录成功',
    data: {
      token,
      userInfo: { id: user.id, username: user.username, role: user.role }
    }
  });
});

module.exports = router;