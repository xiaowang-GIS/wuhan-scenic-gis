const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db');

const authRouter = require('./routes/auth');
const scenicRouter = require('./routes/scenic');
const thirdPartyRouter = require('./routes/thirdParty');

const app = express();
app.use(cors());
app.use(express.json());

// 测试数据库连接
sequelize.authenticate()
  .then(() => console.log('✅ 数据库连接成功'))
  .catch(err => console.error('❌ 数据库连接失败:', err));

// 自动同步数据表
//sequelize.sync({ alter: true }).then(() => console.log('✅ 数据表同步完成'));

// 注册全局路由
app.use('/api/auth', authRouter);
app.use('/api/scenic', scenicRouter);
app.use('/api/third', thirdPartyRouter);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 后端服务已启动: http://localhost:${PORT}`);
});