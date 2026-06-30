<template>
  <div id="cesiumContainer" class="cesium-container"></div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import request from '../utils/request';

let viewer = null;

const initCesium = async () => {
  // 高德影像底图
  const amapImagery = new Cesium.UrlTemplateImageryProvider({
    url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
    subdomains: ['1', '2', '3', '4'],
    tilingScheme: new Cesium.WebMercatorTilingScheme()
  });

  viewer = new Cesium.Viewer('cesiumContainer', {
    imageryProvider: amapImagery,
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    animation: false,
    timeline: false,
    fullscreenButton: true
  });

  // 加载全球地形
  viewer.terrainProvider = Cesium.createWorldTerrain();

  // 飞行定位到武汉
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(114.305, 30.593, 50000),
    duration: 2
  });

  loadScenicPoints();
};

const loadScenicPoints = async () => {
  const res = await request.get('/scenic/list', { params: { pageSize: 100 } });
  const features = res.data.features;

  features.forEach(feature => {
    const [lng, lat] = feature.geometry.coordinates;
    viewer.entities.add({
      name: feature.properties.name,
      position: Cesium.Cartesian3.fromDegrees(lng, lat),
      point: {
        pixelSize: 10,
        color: Cesium.Color.RED,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2
      },
      label: {
        text: feature.properties.name,
        font: '14px sans-serif',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 2,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -12)
      },
      description: `
        <h4 style="margin:0 0 8px 0">${feature.properties.name}</h4>
        <p style="margin:4px 0">评分：${feature.properties.rating} 分</p>
        <p style="margin:4px 0">地址：${feature.properties.address}</p>
        <p style="margin:4px 0">${feature.properties.description}</p>
      `
    });
  });
};

onMounted(() => { initCesium(); });
onUnmounted(() => { if (viewer) { viewer.destroy(); viewer = null; } });
</script>

<style scoped>
.cesium-container {
  width: 100%;
  height: 100%;
}
</style>