<template>
  <div class="traffic-panel">
    <div class="panel-header">
      <span class="title">交通状况</span>
      <el-switch v-model="showLayer" @change="toggleLayer" size="small" />
    </div>

    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="errorMsg" class="error-tip">{{ errorMsg }}</div>

    <div v-else-if="trafficData" class="traffic-content">
      <!-- 整体路况评价 -->
      <div class="eval-card" :class="statusClass">
        <div class="eval-status">{{ evaluationText }}</div>
        <div class="eval-desc">{{ trafficData.description }}</div>
      </div>

      <!-- 周边道路明细列表 -->
      <div class="road-list" v-if="trafficData.roads?.length > 0">
        <div class="road-title">周边道路</div>
        <div 
          v-for="road in trafficData.roads" 
          :key="road.name" 
          class="road-item"
        >
          <div class="road-name">{{ road.name }}</div>
          <div class="road-info">
            <el-tag :type="getRoadStatusType(road.status)" size="small">
              {{ getRoadStatusText(road.status) }}
            </el-tag>
            <span class="road-speed">{{ road.speed }}km/h</span>
          </div>
        </div>
      </div>

      <el-button 
        size="small" 
        style="width:100%; margin-top:10px" 
        @click="queryTraffic"
      >
        刷新周边交通
      </el-button>
    </div>

    <div v-else class="empty-tip">点击景点查看周边交通</div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import request from '../utils/request';

const props = defineProps({ location: { type: String, default: '' } });
const emit = defineEmits(['toggleLayer']);

const showLayer = ref(false);
const trafficData = ref(null);
const loading = ref(false);
const errorMsg = ref('');

const statusClass = computed(() => {
  const status = trafficData.value?.evaluation?.status;
  if (status === '1') return 'status-smooth';
  if (status === '2') return 'status-slow';
  if (status === '3') return 'status-congest';
  if (status === '4') return 'status-block';
  return '';
});

const evaluationText = computed(() => {
  return trafficData.value?.evaluation?.description || '未知';
});

const getRoadStatusText = (status) => {
  const map = { 0: '未知', 1: '畅通', 2: '缓行', 3: '拥堵', 4: '严重拥堵' };
  return map[status] || '未知';
};

const getRoadStatusType = (status) => {
  const map = { 1: 'success', 2: 'warning', 3: 'danger', 4: 'danger' };
  return map[status] || 'info';
};

const queryTraffic = async () => {
  if (!props.location) return;
  loading.value = true;
  errorMsg.value = '';
  try {
    const res = await request.get('/third/traffic', { 
      params: { location: props.location, radius: 1000 } 
    });
    if (res.code === '200') {
      trafficData.value = res;
    } else {
      errorMsg.value = res.msg || '交通查询失败';
      trafficData.value = null;
    }
  } catch (err) {
    errorMsg.value = '网络请求失败';
    trafficData.value = null;
  } finally {
    loading.value = false;
  }
};

const toggleLayer = (val) => {
  emit('toggleLayer', val);
};

watch(() => props.location, (newVal) => {
  if (newVal) queryTraffic();
  else {
    trafficData.value = null;
    errorMsg.value = '';
  }
}, { immediate: true });
</script>

<style scoped>
.traffic-panel {
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-top: 12px;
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
.eval-card {
  padding: 10px;
  border-radius: 6px;
  margin-bottom: 10px;
}
.status-smooth { background: #f0f9eb; color: #67c23a; }
.status-slow { background: #fdf6ec; color: #e6a23c; }
.status-congest { background: #fef0f0; color: #f56c6c; }
.status-block { background: #fef0f0; color: #c00; }
.eval-status { font-weight: 600; font-size: 15px; margin-bottom: 4px; }
.eval-desc { font-size: 12px; line-height: 1.4; }
.road-title { font-size: 13px; font-weight: 500; color: #333; margin-bottom: 6px; }
.road-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid #f5f5f5;
  font-size: 12px;
}
.road-name { color: #333; }
.road-info { display: flex; align-items: center; gap: 8px; }
.road-speed { color: #999; font-size: 11px; }
.loading, .empty-tip, .error-tip {
  text-align: center;
  padding: 15px 0;
  font-size: 13px;
  color: #999;
}
.error-tip { color: #f56c6c; }
</style>