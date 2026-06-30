const jwt = require('jsonwebtoken');
const JWT_SECRET = 'wuhan_gis_secret_key_2024';

module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ code: 401, msg: '未登录，请先登录' });
  
  try {
    const user = jwt.verify(token, JWT_SECRET);
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ code: 401, msg: 'Token无效或已过期' });
  }
};