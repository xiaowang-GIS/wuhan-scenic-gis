<template>
  <div class="route-plan">
    <div class="tool-title">路径导航规划</div>
    <el-form size="small" label-width="50px">
      <el-form-item label="起点">
        <el-input v-model="startName" placeholder="点击地图选起点" readonly />
      </el-form-item>
      <el-form-item label="终点">
        <el-input v-model="endName" placeholder="点击地图选终点" readonly />
      </el-form-item>
      <el-form-item>
        <el-radio-group v-model="routeType" size="small">
          <el-radio value="driving">驾车</el-radio>
          <el-radio value="walking">步行</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" size="small" style="width:100%" @click="planRoute" :disabled="!startCoord || !endCoord">
          开始规划
        </el-button>
        <el-button size="small" style="width:100%; margin-top:5px" @click="clearRoute">清除路线</el-button>
      </el-form-item>
    </el-form>
    <div v-if="routeInfo" class="route-info">
      <p>总距离：{{ routeInfo.distance }}</p>
      <p>预计耗时：{{ routeInfo.duration }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { LineString } from 'ol/geom';
import { Feature } from 'ol';
import { fromLonLat, toLonLat } from 'ol/proj';
import Stroke from 'ol/style/Stroke';
import Style from 'ol/style/Style';
import request from '../utils/request';

const props = defineProps(['map']);

const startName = ref('');
const endName = ref('');
const startCoord = ref(null);
const endCoord = ref(null);
const routeType = ref('driving');
const routeInfo = ref(null);
const selectMode = ref('start');

let routeLayer = null;
let routeSource = null;
let clickHandler = null;

const initRouteLayer = () => {
  routeSource = new VectorSource();
  routeLayer = new VectorLayer({
    source: routeSource,
    style: new Style({
      stroke: new Stroke({ color: '#409eff', width: 5, lineDash: [10, 5] })
    }),
    zIndex: 9
  });
  props.map.addLayer(routeLayer);
};

const handleMapClick = (evt) => {
  const lonLat = toLonLat(evt.coordinate);
  const coordStr = `(${lonLat[0].toFixed(4)}, ${lonLat[1].toFixed(4)})`;
  
  if (selectMode.value === 'start') {
    startCoord.value = lonLat;
    startName.value = `起点${coordStr}`;
    selectMode.value = 'end';
  } else {
    endCoord.value = lonLat;
    endName.value = `终点${coordStr}`;
    selectMode.value = 'start';
  }
};

const planRoute = async () => {
  const origin = `${startCoord.value[0]},${startCoord.value[1]}`;
  const destination = `${endCoord.value[0]},${endCoord.value[1]}`;
  
  const res = await request.get('/third/route', { params: { origin, destination } });
  if (res.status !== '1') return;
  
  const path = res.route.paths[0];
  const coords = [];
  path.steps.forEach(step => {
    step.polyline.split(';').forEach(item => {
      const [lng, lat] = item.split(',').map(Number);
      coords.push(fromLonLat([lng, lat]));
    });
  });

  routeSource.clear();
  routeSource.addFeature(new Feature({ geometry: new LineString(coords) }));
  props.map.getView().fit(routeSource.getExtent(), { padding: [80, 80, 80, 80] });

  routeInfo.value = {
    distance: (path.distance / 1000).toFixed(2) + ' 公里',
    duration: Math.round(path.duration / 60) + ' 分钟'
  };
};

const clearRoute = () => {
  routeSource.clear();
  startName.value = '';
  endName.value = '';
  startCoord.value = null;
  endCoord.value = null;
  routeInfo.value = null;
  selectMode.value = 'start';
};

onMounted(() => {
  initRouteLayer();
  clickHandler = props.map.on('click', handleMapClick);
});

onUnmounted(() => {
  props.map.un('click', handleMapClick);
  props.map.removeLayer(routeLayer);
});

defineExpose({ clearRoute });
</script>

<style scoped>
.route-plan {
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.tool-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 10px;
  color: #333;
}
.route-info {
  margin-top: 10px;
  padding: 8px;
  background: #f0f9ff;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.8;
}
</style>