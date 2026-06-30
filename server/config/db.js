const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('wuhan_scenic', 'root', 'wtj510529', {
  host: 'localhost',
  dialect: 'mysql',
  timezone: '+08:00',
  logging: false
});

module.exports = sequelize;