<template>
  <div class="map-container" ref="mapRef"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import Heatmap from 'ol/layer/Heatmap';
import VectorSource from 'ol/source/Vector';
import XYZ from 'ol/source/XYZ';
import GeoJSON from 'ol/format/GeoJSON';
import { fromLonLat } from 'ol/proj';
import Style from 'ol/style/Style';
import Circle from 'ol/style/Circle';
import Fill from 'ol/style/Fill';
import Stroke from 'ol/style/Stroke';
import Text from 'ol/style/Text';
import request from '../utils/request';

const emit = defineEmits(['selectScenic', 'mapReady']);
const mapRef = ref(null);
let map = null;
let scenicLayer = null;
let heatmapLayer = null;
let scenicSource = null;
let hoverFeature = null;

// 初始化地图
const initMap = () => {
  // 高德底图
  const amapLayer = new TileLayer({
    source: new XYZ({
      url: 'https://webrd0{1-4}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
      crossOrigin: 'anonymous'
    }),
    zIndex: 1
  });

  // 景点数据源
  scenicSource = new VectorSource();

  // 景点矢量图层 - 高zIndex + 动态样式
  scenicLayer = new VectorLayer({
    source: scenicSource,
    zIndex: 100,
    style: feature => {
      const isHover = feature === hoverFeature;
      const radius = isHover ? 12 : 9;
      
      return new Style({
        image: new Circle({
          radius: radius,
          // 发光阴影效果
          stroke: new Stroke({
            color: '#ffffff',
            width: 3
          }),
          fill: new Fill({
            color: isHover ? '#e63946' : '#f56c6c'
          })
        }),
        // 文字标注 - 加粗描边，保证清晰度
        text: new Text({
          text: feature.get('name') || '',
          font: 'bold 13px "Microsoft YaHei", sans-serif',
          fill: new Fill({ color: '#1a1a1a' }),
          stroke: new Stroke({ color: '#ffffff', width: 4 }),
          offsetY: -16,
          overflow: true
        })
      });
    }
  });

  map = new Map({
    target: mapRef.value,
    layers: [amapLayer, scenicLayer],
    view: new View({
      center: fromLonLat([114.305, 30.593]),
      zoom: 11,
      minZoom: 8,
      maxZoom: 18
    })
  });

  // 鼠标悬停高亮
  map.on('pointermove', (evt) => {
    const feature = map.forEachFeatureAtPixel(evt.pixel, f => f, { hitTolerance: 5 });
    if (feature !== hoverFeature) {
      hoverFeature = feature;
      scenicLayer.changed(); // 触发样式重绘
      map.getViewport().style.cursor = feature ? 'pointer' : 'default';
    }
  });

  // 景点点击事件
  map.on('singleclick', (evt) => {
    const feature = map.forEachFeatureAtPixel(evt.pixel, f => f, { hitTolerance: 8 });
    if (feature && feature.get('name')) {
      const props = feature.getProperties();
      const location = `${props.lng},${props.lat}`;
      emit('selectScenic', { properties: props, location });
    }
  });

  console.log('地图初始化完成');
  emit('mapReady', map);
};

// 加载景点数据
const loadScenicData = async (params = {}) => {
  try {
    console.log('查询参数:', params);
    const res = await request.get('/scenic/list', { params: { ...params, pageSize: 100 } });
    
    if (res.code !== 200) return;
    
    const features = new GeoJSON().readFeatures(res.data, {
      featureProjection: 'EPSG:3857'
    });

    scenicSource.clear();
    scenicSource.addFeatures(features);

    // 自动缩放至结果范围
    if (features.length > 0) {
      map.getView().fit(scenicSource.getExtent(), {
        padding: [120, 320, 120, 120], // 左侧留面板空间
        duration: 600,
        maxZoom: 15
      });
    }
  } catch (err) {
    console.error('加载景点失败:', err);
  }
};

// 热力图
const initHeatmap = () => {
  if (heatmapLayer) return;
  heatmapLayer = new Heatmap({
    source: scenicSource,
    blur: 20,
    radius: 14,
    zIndex: 50,
    weight: feature => (feature.get('hot_value') || 50) / 100
  });
  map.addLayer(heatmapLayer);
};

const removeHeatmap = () => {
  if (heatmapLayer) {
    map.removeLayer(heatmapLayer);
    heatmapLayer = null;
  }
};

onMounted(() => {
  initMap();
  loadScenicData();
});

onUnmounted(() => {
  map?.dispose();
});

defineExpose({ loadScenicData, initHeatmap, removeHeatmap, map, scenicSource });
</script>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
}
</style>