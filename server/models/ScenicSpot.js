const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ScenicSpot = sequelize.define('scenic_spot', {
  name: { type: DataTypes.STRING, allowNull: false },
  type: DataTypes.STRING,
  address: DataTypes.STRING,
  lng: DataTypes.DECIMAL(10,7),
  lat: DataTypes.DECIMAL(10,7),
  rating: DataTypes.DECIMAL(2,1),
  description: DataTypes.TEXT,
  image_url: DataTypes.STRING,
  area: DataTypes.STRING,
  hot_value: { type: DataTypes.INTEGER, defaultValue: 50 }
}, { 
  timestamps: false, // 彻底关闭自动时间戳，不再查询create_time
  freezeTableName: true,
  tableName: 'scenic_spot'
});

module.exports = ScenicSpot;