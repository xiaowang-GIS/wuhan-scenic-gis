const express = require('express');
const router = express.Router();
const ScenicSpot = require('../models/ScenicSpot');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');

// 多条件查询景点（公开接口，返回GeoJSON）
router.get('/list', async (req, res) => {
  try {
    const { name = '', type = '', area = '', pageNum = 1, pageSize = 20 } = req.query;
    const where = {};

    if (name.trim()) {
      where.name = { [Op.like]: `%${name.trim()}%` };
    }
    if (type) where.type = type;
    if (area) where.area = area;

    const { count, rows } = await ScenicSpot.findAndCountAll({
      where,
      offset: (Number(pageNum) - 1) * Number(pageSize),
      limit: Number(pageSize),
      order: [['id', 'DESC']]
    });

    res.json({
      code: 200,
      msg: '查询成功',
      data: {
        total: count,
        list: rows,
        pageNum: Number(pageNum),
        pageSize: Number(pageSize)
      }
    });
  } catch (err) {
    console.error('景点查询失败：', err);
    res.json({ code: 500, msg: '查询失败', error: err.message });
  }
});
    const { count, rows } = await ScenicSpot.findAndCountAll({
      where,
      offset: (page - 1) * Number(pageSize),
      limit: Number(pageSize)
    });

    console.log(`查询到 ${count} 条景点数据`); // 后端终端会打印

    const geojson = {
      type: 'FeatureCollection',
      features: rows.map(item => ({
        type: 'Feature',
        properties: item.toJSON(),
        geometry: {
          type: 'Point',
          coordinates: [parseFloat(item.lng), parseFloat(item.lat)]
        }
      }))
    };

    res.json({ code: 200, data: geojson, total: count });
  } catch (err) {
    console.error('查询失败:', err);
    res.json({ code: 500, msg: '查询失败', error: err.message });
  }
});

// 新增景点（管理员）
router.post('/add', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ code: 403, msg: '无管理员权限' });
  const scenic = await ScenicSpot.create(req.body);
  res.json({ code: 200, data: scenic, msg: '新增成功' });
});

// 修改景点（管理员）
router.put('/update/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ code: 403, msg: '无管理员权限' });
  await ScenicSpot.update(req.body, { where: { id: req.params.id } });
  res.json({ code: 200, msg: '修改成功' });
});

// 删除景点（管理员）
router.delete('/delete/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ code: 403, msg: '无管理员权限' });
  await ScenicSpot.destroy({ where: { id: req.params.id } });
  res.json({ code: 200, msg: '删除成功' });
});

// 批量新增景点（Excel导入用）
router.post('/batchAdd', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ code: 403, msg: '无管理员权限' });
  const { list } = req.body;
  if (!Array.isArray(list) || list.length === 0) {
    return res.json({ code: 400, msg: '数据格式错误' });
  }
  
  const result = await ScenicSpot.bulkCreate(list);
  res.json({ code: 200, msg: `成功导入${result.length}条景点数据`, data: result });
});

// 获取全部景点（Excel导出用）
router.get('/all', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ code: 403, msg: '无管理员权限' });
  const list = await ScenicSpot.findAll();
  res.json({ code: 200, data: list });
});

module.exports = router;