<template>
  <div id="cesiumContainer" class="cesium-container"></div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import * as Cesium from 'cesium'

let viewer = null

onMounted(() => {
  // 1. 初始化基础地球
  viewer = new Cesium.Viewer('cesiumContainer', {
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    animation: false,
    timeline: false,
    fullscreenButton: false
  })

  // 2. 追加高德街道底图（国内加载更快）
  viewer.imageryLayers.addImageryProvider(
    new Cesium.UrlTemplateImageryProvider({
      url: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
      subdomains: ['1', '2', '3', '4'],
      tilingScheme: new Cesium.WebMercatorTilingScheme()
    })
  )

  // 3. 强制把视角定位到武汉，避免飞到太空/地下导致蓝屏
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(114.31, 30.59, 150000),
    duration: 1.5
  })
})

onUnmounted(() => {
  if (viewer) {
    viewer.destroy()
    viewer = null
  }
})
</script>

<style scoped>
.cesium-container {
  width: 100%;
  height: 100%;
}
</style>