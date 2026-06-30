const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('sys_user', {
  username: { 
    type: DataTypes.STRING(50), 
    allowNull: false, 
    unique: true 
  },
  password: { 
    type: DataTypes.STRING(100), 
    allowNull: false 
  },
  role: { 
    type: DataTypes.STRING(20), 
    defaultValue: 'user'
  }
}, { 
  timestamps: false, // 关闭自动时间戳
  freezeTableName: true,
  tableName: 'sys_user'
});

module.exports = User;