const express = require('express');
const router = express.Router();
const axios = require('axios');

// 替换为你自己申请的Key
const AMAP_KEY = 'e59e93a10b6d5d9198f0167ef184697b';
const WEATHER_KEY = '你的和风天气开发版Key';

// 驾车路径规划
router.get('/route', async (req, res) => {
  const { origin, destination } = req.query;
  try {
    const result = await axios.get('https://restapi.amap.com/v3/direction/driving', {
      params: { origin, destination, key: AMAP_KEY }
    });
    res.json(result.data);
  } catch (err) {
    res.json({ status: '0', msg: '路径规划失败' });
  }
});

// 实时天气查询
router.get('/weather', async (req, res) => {
  const { location } = req.query;
  if (!location) {
    return res.json({ code: '400', msg: '缺少坐标参数' });
  }
  try {
    console.log('【天气请求】坐标：', location);
    const result = await axios.get('https://restapi.amap.com/v3/weather/weatherInfo', {
      params: {
        city: location,
        key: AMAP_KEY,
        extensions: 'base',
        output: 'JSON'
      },
      timeout: 10000
    });
    console.log('【天气返回】：', result.data);

    if (result.data.status === '1' && result.data.lives?.length > 0) {
      const live = result.data.lives[0];
      res.json({
        code: '200',
        now: {
          temp: live.temperature,
          feelsLike: live.temperature,
          text: live.weather,
          windDir: live.winddirection,
          windScale: live.windpower,
          humidity: live.humidity,
          vis: live.visibility || '10'
        },
        obsTime: live.reporttime
      });
    } else {
      res.json({ 
        code: '500', 
        msg: result.data.info || '天气查询失败',
        detail: result.data 
      });
    }
  } catch (err) {
    console.error('【天气接口报错】', err.response?.data || err.message);
    res.json({ 
      code: '500', 
      msg: '天气查询失败', 
      error: err.response?.data?.info || err.message 
    });
  }
});

// 周边交通态势
router.get('/traffic', async (req, res) => {
  const { location, radius = 1000 } = req.query;
  if (!location) {
    return res.json({ code: '400', msg: '缺少坐标参数' });
  }
  try {
    console.log('【交通请求】坐标：', location);
    const result = await axios.get('https://restapi.amap.com/v3/traffic/status/circle', {
      params: {
        location,
        radius,
        key: AMAP_KEY,
        level: 5,
        extensions: 'all' // 关键修复：必须加这个参数才返回roads道路列表
      },
      timeout: 10000
    });
    console.log('【交通返回】：', result.data);

    if (result.data.status === '1') {
      res.json({
        code: '200',
        description: result.data.trafficinfo.description,
        evaluation: result.data.trafficinfo.evaluation,
        roads: result.data.trafficinfo.roads || [] // 道路明细数组
      });
    } else {
      res.json({ 
        code: '500', 
        msg: result.data.info || '交通查询失败',
        detail: result.data 
      });
    }
  } catch (err) {
    console.error('【交通接口报错】', err.response?.data || err.message);
    res.json({ 
      code: '500', 
      msg: '交通查询失败', 
      error: err.response?.data?.info || err.message 
    });
  }
});

module.exports = router;