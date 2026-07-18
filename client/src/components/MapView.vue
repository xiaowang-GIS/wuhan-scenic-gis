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
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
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

const initMap = () => {
  const amapLayer = new TileLayer({
    source: new XYZ({
      url: 'https://webrd0{1-4}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
      crossOrigin: 'anonymous'
    }),
    zIndex: 1
  });

  scenicSource = new VectorSource();

  scenicLayer = new VectorLayer({
    source: scenicSource,
    zIndex: 100,
    style: feature => {
      const isHover = feature === hoverFeature;
      return new Style({
        image: new Circle({
          radius: isHover ? 12 : 9,
          stroke: new Stroke({ color: '#ffffff', width: 3 }),
          fill: new Fill({ color: isHover ? '#e63946' : '#f56c6c' })
        }),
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

  map.on('pointermove', evt => {
    const feature = map.forEachFeatureAtPixel(evt.pixel, f => f, { hitTolerance: 5 });
    if (feature !== hoverFeature) {
      hoverFeature = feature;
      scenicLayer.changed();
      map.getViewport().style.cursor = feature ? 'pointer' : 'default';
    }
  });

  map.on('singleclick', evt => {
    const feature = map.forEachFeatureAtPixel(evt.pixel, f => f, { hitTolerance: 8 });
    if (feature && feature.get('name')) {
      const props = feature.getProperties();
      emit('selectScenic', { properties: props, location: `${props.lng},${props.lat}` });
    }
  });

  emit('mapReady', map);
};

const loadScenicData = async (params = {}) => {
  try {
    const res = await request.get('/scenic/list', { params: { ...params, pageSize: 100 } });
    if (res.code !== 200) return;

    const list = Array.isArray(res.data) ? res.data : (res.data?.list || []);
    const features = list.map(item => {
      const feat = new Feature({
        geometry: new Point(fromLonLat([Number(item.lng), Number(item.lat)])),
        id: item.id,
        name: item.name,
        type: item.type,
        area: item.area,
        address: item.address,
        lng: item.lng,
        lat: item.lat,
        rating: item.rating,
        hot_value: item.hot_value,
        description: item.description
      });
      feat.setId(item.id);
      return feat;
    });

    scenicSource.clear();
    scenicSource.addFeatures(features);

    if (map && features.length > 0) {
      map.getView().fit(scenicSource.getExtent(), {
        padding: [120, 320, 120, 120],
        duration: 600,
        maxZoom: 15
      });
    }
  } catch (err) {
    console.error('加载景点失败:', err);
  }
};

const initHeatmap = () => {
  if (heatmapLayer) {
    scenicLayer.setVisible(false);
    return;
  }
  
  heatmapLayer = new Heatmap({
    source: scenicSource,
    zIndex: 99,
    radius: 60,
    blur: 45,
    opacity: 0.95,
    weight: feature => {
      const hotValue = feature.get('hot_value') || 50;
      return Math.max(0.1, Math.min(1, hotValue / 100));
    },
    gradient: [
      'rgba(0, 100, 255, 0)',
      'rgba(0, 210, 255, 0.7)',
      'rgba(0, 255, 180, 0.75)',
      'rgba(255, 255, 0, 0.85)',
      'rgba(255, 140, 0, 0.92)',
      'rgba(255, 30, 30, 1)'
    ]
  });

  map.addLayer(heatmapLayer);
  scenicLayer.setVisible(false);
};

const removeHeatmap = () => {
  if (map && heatmapLayer) {
    map.removeLayer(heatmapLayer);
    heatmapLayer = null;
  }
  scenicLayer.setVisible(true);
};

onMounted(() => {
  initMap();
  if (map) loadScenicData();
});

onUnmounted(() => {
  map?.dispose();
});

defineExpose({
  loadScenicData,
  initHeatmap,
  removeHeatmap,
  map,
  scenicSource
});
</script>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
}
</style>