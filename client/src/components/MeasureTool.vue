<template>
  <div class="measure-tool">
    <div class="tool-title">空间测量</div>
    <el-button-group size="small" style="width:100%">
      <el-button :type="activeType==='length'?'primary':''" @click="startMeasure('length')">距离测量</el-button>
      <el-button :type="activeType==='area'?'primary':''" @click="startMeasure('area')">面积测量</el-button>
    </el-button-group>
    <el-button size="small" style="width:100%; margin-top:8px" @click="clearMeasure">清除测量</el-button>
    <div v-if="resultText" class="result">测量结果：{{ resultText }}</div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue';
import Draw from 'ol/interaction/Draw';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { getLength, getArea } from 'ol/sphere';
import { unByKey } from 'ol/Observable';
import Style from 'ol/style/Style';
import Stroke from 'ol/style/Stroke';
import Fill from 'ol/style/Fill';

const props = defineProps(['map']);
const activeType = ref('');
const resultText = ref('');

let draw = null;
let drawEndListener = null;
const measureSource = new VectorSource();
const measureLayer = new VectorLayer({ 
  source: measureSource,
  style: new Style({
    stroke: new Stroke({ color: '#409eff', width: 3 }),
    fill: new Fill({ color: 'rgba(64, 158, 255, 0.2)' })
  }),
  zIndex: 99
});

// 兜底：移除地图上所有的Draw交互，杜绝残留
const clearAllDrawInteractions = () => {
  if (!props.map) return;
  const interactions = props.map.getInteractions().getArray();
  // 倒序遍历移除所有Draw类型交互
  for (let i = interactions.length - 1; i >= 0; i--) {
    if (interactions[i] instanceof Draw) {
      props.map.removeInteraction(interactions[i]);
    }
  }
  draw = null;
};

// 开启测量
const startMeasure = (type) => {
  if (!props.map) return;
  // 先全量清理，防止重复叠加
  clearMeasure();
  activeType.value = type;

  // 图层去重添加
  const layers = props.map.getLayers().getArray();
  if (!layers.includes(measureLayer)) {
    props.map.addLayer(measureLayer);
  }

  // 创建绘制交互
  draw = new Draw({
    source: measureSource,
    type: type === 'length' ? 'LineString' : 'Polygon'
  });
  props.map.addInteraction(draw);

  // 绑定绘制完成事件
  drawEndListener = draw.on('drawend', (evt) => {
    const geom = evt.feature.getGeometry();
    let value, unit;
    if (type === 'length') {
      value = getLength(geom);
      unit = value > 1000 ? (value/1000).toFixed(2)+' 公里' : value.toFixed(2)+' 米';
    } else {
      value = getArea(geom);
      unit = value > 1e6 ? (value/1e6).toFixed(2)+' 平方公里' : value.toFixed(2)+' 平方米';
    }
    resultText.value = unit;
    // 绘制完成后立即移除交互，禁止连续绘制
    clearAllDrawInteractions();
  });
};

// 彻底清理所有测量资源
const clearMeasure = () => {
  if (!props.map) return;
  // 1. 解绑事件
  if (drawEndListener) {
    unByKey(drawEndListener);
    drawEndListener = null;
  }
  // 2. 移除所有Draw交互（兜底）
  clearAllDrawInteractions();
  // 3. 清空矢量数据
  measureSource.clear();
  // 4. 移除测量图层
  const layers = props.map.getLayers().getArray();
  if (layers.includes(measureLayer)) {
    props.map.removeLayer(measureLayer);
  }
  activeType.value = '';
  resultText.value = '';
};

// 组件销毁前强制全量清理，解决v-if关闭后残留问题
onBeforeUnmount(() => {
  clearMeasure();
});
</script>

<style scoped>
.measure-tool {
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
.result {
  margin-top: 10px;
  padding: 8px;
  background: #f0f9ff;
  border-radius: 4px;
  font-size: 13px;
  color: #409eff;
  text-align: center;
}
</style>