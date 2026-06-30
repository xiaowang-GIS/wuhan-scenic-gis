<template>
  <div class="weather-panel">
    <div class="panel-header">
      <span class="title">实时天气</span>
      <el-tag v-if="weatherData" :type="weatherType" size="small">{{ weatherData.now.text }}</el-tag>
    </div>

    <div v-if="loading" class="loading">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载中...</span>
    </div>

    <div v-else-if="weatherData" class="weather-content">
      <div class="temp-row">
        <span class="temp">{{ weatherData.now.temp }}°C</span>
        <span class="feels-like">体感 {{ weatherData.now.feelsLike }}°C</span>
      </div>
      
      <div class="info-grid">
        <div class="info-item">
          <span class="label">风向</span>
          <span class="value">{{ weatherData.now.windDir }}</span>
        </div>
        <div class="info-item">
          <span class="label">风力</span>
          <span class="value">{{ weatherData.now.windScale }}级</span>
        </div>
        <div class="info-item">
          <span class="label">湿度</span>
          <span class="value">{{ weatherData.now.humidity }}%</span>
        </div>
        <div class="info-item">
          <span class="label">能见度</span>
          <span class="value">{{ weatherData.now.vis }}km</span>
        </div>
      </div>

      <div class="update-time">
        更新：{{ formatTime(weatherData.obsTime) }}
      </div>
    </div>

    <div v-else class="empty-tip">点击景点查看天气</div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { Loading } from '@element-plus/icons-vue';
import request from '../utils/request';

const props = defineProps({ location: { type: String, default: '' } });

const weatherData = ref(null);
const loading = ref(false);

const weatherType = computed(() => {
  const text = weatherData.value?.now.text || '';
  if (text.includes('晴')) return 'success';
  if (text.includes('云') || text.includes('阴')) return 'info';
  if (text.includes('雨') || text.includes('雪')) return 'warning';
  return '';
});

const formatTime = (timeStr) => {
  if (!timeStr) return '-';
  return timeStr.replace('T', ' ').substring(5, 16);
};

watch(() => props.location, async (newVal) => {
  if (!newVal) { weatherData.value = null; return; }
  loading.value = true;
  try {
    const res = await request.get('/third/weather', { params: { location: newVal } });
    if (res.code === '200') weatherData.value = res;
  } finally {
    loading.value = false;
  }
}, { immediate: true });
</script>

<style scoped>
.weather-panel {
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}
.title { font-weight: 600; font-size: 14px; color: #333; }
.temp-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
}
.temp { font-size: 32px; font-weight: 500; color: #333; line-height: 1; }
.feels-like { font-size: 12px; color: #999; }
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 10px;
}
.info-item { display: flex; flex-direction: column; gap: 2px; }
.label { font-size: 12px; color: #999; }
.value { font-size: 13px; color: #333; }
.update-time { font-size: 11px; color: #bbb; text-align: right; }
.loading, .empty-tip {
  text-align: center;
  padding: 20px 0;
  color: #999;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
</style>