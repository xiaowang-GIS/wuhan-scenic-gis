<template>
  <div class="map-index">
    <!-- 顶部工具栏 -->
    <div class="top-bar">
      <span class="sys-title">武汉市景点WebGIS系统</span>
      <el-button-group size="small">
        <el-button :type="mode==='2d'?'primary':''" @click="mode = '2d'">2D地图</el-button>
        <el-button :type="mode==='3d'?'primary':''" @click="mode = '3d'">3D地形</el-button>
      </el-button-group>
      <el-button size="small" :type="showHeatmap?'primary':''" @click="toggleHeatmap">
        {{ showHeatmap ? '关闭热力图' : '开启热力图' }}
      </el-button>
      <el-button size="small" :type="showMeasure?'primary':''" @click="showMeasure = !showMeasure">测量工具</el-button>
      <el-button size="small" :type="showRoute?'primary':''" @click="showRoute = !showRoute">路径规划</el-button>
      <el-button size="small" :type="showWeather?'primary':''" @click="showWeather = !showWeather">天气详情</el-button>
      <el-button size="small" :type="showTraffic?'primary':''" @click="showTraffic = !showTraffic">交通状况</el-button>
      <el-button v-if="isAdmin" size="small" type="warning" @click="$router.push('/admin')">管理后台</el-button>
      <el-button size="small" @click="logout">退出登录</el-button>
    </div>

    <!-- 左侧功能面板 -->
    <div class="left-panel">
      <SearchPanel @search="handleSearch" />
      <MeasureTool v-if="showMeasure" :map="map" />
      <RoutePlan v-if="showRoute" :map="map" ref="routeRef" />
      <WeatherDetail v-if="showWeather" :location="currentLocation" />
      <TrafficStatus v-if="showTraffic" :map="map" :location="currentLocation" />
    </div>

    <!-- 地图容器 -->
    <div v-show="mode === '2d'" class="map-wrap">
     <MapView ref="mapRef" @selectScenic="handleSelectScenic" @mapReady="handleMapReady" />
    </div>
    <div v-show="mode === '3d'" class="map-wrap">
      <CesiumMap ref="cesiumRef" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import MapView from '../components/MapView.vue';
import SearchPanel from '../components/SearchPanel.vue';
import MeasureTool from '../components/MeasureTool.vue';
import RoutePlan from '../components/RoutePlan.vue';
import WeatherDetail from '../components/WeatherDetail.vue';
import TrafficStatus from '../components/TrafficStatus.vue';
import CesiumMap from '../components/CesiumMap.vue';

const router = useRouter();
const mapRef = ref();
const routeRef = ref();
const map = ref(null);
const mode = ref('2d');
const showHeatmap = ref(false);
const showMeasure = ref(false);
const showRoute = ref(false);
const showWeather = ref(true);
const showTraffic = ref(false);
const currentLocation = ref('');

const isAdmin = computed(() => localStorage.getItem('gis_role') === 'admin');

// 新增：地图就绪回调，稳定获取map实例
const handleMapReady = (mapInstance) => {
  map.value = mapInstance;
  console.log('地图实例已加载', mapInstance);
};

const handleSearch = (params) => {
  mapRef.value.loadScenicData(params);
};

const handleSelectScenic = ({ location }) => {
  currentLocation.value = location;
  if (!showWeather.value) showWeather.value = true;
};

const toggleHeatmap = () => {
  showHeatmap.value = !showHeatmap.value;
  if (showHeatmap.value) {
    mapRef.value.initHeatmap(); // 必须和子组件 expose 的方法名完全一致
  } else {
    mapRef.value.removeHeatmap();
  }
};

const logout = () => {
  localStorage.clear();
  ElMessage.success('已退出登录');
  router.push('/login');
};
</script>

<style scoped>
.map-index {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
}
.top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50px;
  background: rgba(255,255,255,0.95);
  z-index: 100;
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.sys-title {
  font-weight: bold;
  font-size: 18px;
  margin-right: 15px;
  color: #333;
}
.left-panel {
  position: absolute;
  top: 60px;
  left: 10px;
  width: 280px;
  z-index: 99;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: calc(100vh - 70px);
  overflow-y: auto;
  padding-right: 5px;
}
.map-wrap {
  width: 100%;
  height: 100%;
}
</style>