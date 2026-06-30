<template>
  <div class="search-panel">
    <div class="panel-title">景点查询</div>
    
    <!-- 热门景点快捷入口 -->
    <div class="hot-spots">
      <span class="hot-label">热门：</span>
      <el-tag
        v-for="item in hotSpots"
        :key="item"
        type="danger"
        effect="plain"
        size="small"
        class="hot-tag"
        @click="quickSearch(item)"
      >
        {{ item }}
      </el-tag>
    </div>

    <!-- 名称搜索：自动补全 -->
    <el-autocomplete
      v-model="query.name"
      :fetch-suggestions="querySearch"
      placeholder="输入景点名称搜索"
      clearable
      size="small"
      style="width:100%; margin:10px 0"
      @select="handleSearch"
      @clear="handleSearch"
    />

    <!-- 筛选条件 -->
    <el-select 
      v-model="query.type" 
      placeholder="景点类型" 
      clearable 
      size="small" 
      style="width:100%; margin-bottom:8px"
      @change="handleSearch"
    >
      <el-option label="历史古迹" value="历史古迹" />
      <el-option label="自然风光" value="自然风光" />
      <el-option label="现代地标" value="现代地标" />
    </el-select>

    <el-select 
      v-model="query.area" 
      placeholder="所属行政区" 
      clearable 
      size="small" 
      style="width:100%"
      @change="handleSearch"
    >
      <el-option label="武昌区" value="武昌区" />
      <el-option label="江汉区" value="江汉区" />
      <el-option label="洪山区" value="洪山区" />
      <el-option label="江岸区" value="江岸区" />
      <el-option label="汉阳区" value="汉阳区" />
      <el-option label="黄陂区" value="黄陂区" />
      <el-option label="江夏区" value="江夏区" />
    </el-select>

    <div class="btn-group">
      <el-button type="primary" size="small" style="flex:1" @click="handleSearch">查询</el-button>
      <el-button size="small" style="flex:1" @click="resetQuery">重置</el-button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import request from '../utils/request';

const emit = defineEmits(['search']);
const query = reactive({ name: '', type: '', area: '' });

// 热门景点列表
const hotSpots = ['黄鹤楼', '东湖生态旅游风景区', '武汉大学', '湖北省博物馆', '江汉路步行街'];

// 自动补全搜索
const querySearch = async (queryString, cb) => {
  if (!queryString) {
    cb([]);
    return;
  }
  try {
    const res = await request.get('/scenic/list', {
      params: { name: queryString, pageSize: 10 }
    });
    const suggestions = res.data.features.map(f => ({ value: f.properties.name }));
    cb(suggestions);
  } catch {
    cb([]);
  }
};

// 热门景点快速查询
const quickSearch = (name) => {
  query.name = name;
  query.type = '';
  query.area = '';
  handleSearch();
};

// 执行查询
const handleSearch = () => {
  emit('search', { ...query });
};

// 重置
const resetQuery = () => {
  query.name = '';
  query.type = '';
  query.area = '';
  emit('search', { ...query });
};
</script>

<style scoped>
.search-panel {
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.panel-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 10px;
  color: #333;
}
.hot-spots {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}
.hot-label {
  font-size: 12px;
  color: #999;
}
.hot-tag {
  cursor: pointer;
  transition: all 0.2s;
}
.hot-tag:hover {
  opacity: 0.8;
}
.btn-group {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
</style>