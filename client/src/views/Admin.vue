<template>
  <div class="admin-page">
    <div class="header">
      <h2>景点数据管理后台</h2>
      <div class="btn-group">
        <el-button type="primary" @click="openAddDialog">新增景点</el-button>
        <el-upload accept=".xlsx,.xls" :show-file-list="false" :before-upload="handleImport">
          <el-button type="success">批量导入Excel</el-button>
        </el-upload>
        <el-button type="warning" @click="handleExport">导出Excel</el-button>
        <el-button @click="$router.push('/')">返回地图</el-button>
      </div>
    </div>

    <div class="search-bar">
      <el-input v-model="query.name" placeholder="景点名称" clearable style="width:200px" />
      <el-select v-model="query.type" placeholder="类型" clearable style="width:150px">
        <el-option label="历史古迹" value="历史古迹" />
        <el-option label="自然风光" value="自然风光" />
        <el-option label="现代地标" value="现代地标" />
      </el-select>
      <el-button type="primary" @click="getList">查询</el-button>
    </div>

    <el-table :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="name" label="景点名称" width="150" />
      <el-table-column prop="type" label="类型" width="100" />
      <el-table-column prop="area" label="所属区域" width="100" />
      <el-table-column prop="lng" label="经度" width="120" />
      <el-table-column prop="lat" label="纬度" width="120" />
      <el-table-column prop="rating" label="评分" width="80" />
      <el-table-column prop="hot_value" label="热度值" width="80" />
      <el-table-column prop="address" label="地址" min-width="150" />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEditDialog(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="query.page"
      v-model:page-size="query.pageSize"
      :total="total"
      @size-change="getList"
      @current-change="getList"
      style="margin-top:15px; justify-content:flex-end"
      layout="total, sizes, prev, pager, next, jumper"
    />

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑景点' : '新增景点'" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="景点名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="景点类型" prop="type">
          <el-select v-model="form.type" style="width:100%">
            <el-option label="历史古迹" value="历史古迹" />
            <el-option label="自然风光" value="自然风光" />
            <el-option label="现代地标" value="现代地标" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属区域" prop="area">
          <el-select v-model="form.area" style="width:100%">
            <el-option label="武昌区" value="武昌区" />
            <el-option label="江汉区" value="江汉区" />
            <el-option label="洪山区" value="洪山区" />
            <el-option label="江岸区" value="江岸区" />
            <el-option label="汉阳区" value="汉阳区" />
            <el-option label="黄陂区" value="黄陂区" />
            <el-option label="江夏区" value="江夏区" />
          </el-select>
        </el-form-item>
        <el-form-item label="经度" prop="lng">
          <el-input v-model="form.lng" />
        </el-form-item>
        <el-form-item label="纬度" prop="lat">
          <el-input v-model="form.lat" />
        </el-form-item>
        <el-form-item label="评分" prop="rating">
          <el-input-number v-model="form.rating" :min="0" :max="5" :step="0.1" />
        </el-form-item>
        <el-form-item label="热度值" prop="hot_value">
          <el-input-number v-model="form.hot_value" :min="0" :max="100" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import * as XLSX from 'xlsx';
import request from '../utils/request';

const formRef = ref();
const dialogVisible = ref(false);
const isEdit = ref(false);
const tableData = ref([]);
const total = ref(0);

const query = reactive({ name: '', type: '', page: 1, pageSize: 10 });
const form = reactive({
  id: null, name: '', type: '', area: '', lng: '', lat: '',
  rating: 4.0, hot_value: 50, address: '', description: '', image_url: ''
});

const rules = {
  name: [{ required: true, message: '请输入景点名称', trigger: 'blur' }],
  lng: [{ required: true, message: '请输入经度', trigger: 'blur' }],
  lat: [{ required: true, message: '请输入纬度', trigger: 'blur' }]
};

// 获取列表
const getList = async () => {
  try {
    const res = await request.get('/scenic/list', { params: query });
    console.log('后台列表接口完整返回：', res);
    
    if (res.code === 200 && res.data?.features) {
      tableData.value = res.data.features.map(f => f.properties);
      total.value = res.total;
      console.log('解析后表格数据：', tableData.value);
    } else {
      ElMessage.error(res.msg || '获取数据失败');
    }
  } catch (err) {
    console.error('获取列表异常：', err);
    ElMessage.error('接口请求失败，请检查后端服务是否正常');
  }
};

// 新增弹窗
const openAddDialog = () => {
  isEdit.value = false;
  Object.keys(form).forEach(key => {
    form[key] = key === 'rating' ? 4.0 : key === 'hot_value' ? 50 : '';
  });
  dialogVisible.value = true;
};

// 编辑弹窗
const openEditDialog = (row) => {
  isEdit.value = true;
  Object.assign(form, row);
  dialogVisible.value = true;
};

// 提交
const handleSubmit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    let res;
    if (isEdit.value) {
      res = await request.put(`/scenic/update/${form.id}`, form);
    } else {
      res = await request.post('/scenic/add', form);
    }
    if (res.code === 200) {
      ElMessage.success('操作成功');
      dialogVisible.value = false;
      getList();
    }
  });
};

// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定删除该景点吗？', '提示', { type: 'warning' }).then(async () => {
    const res = await request.delete(`/scenic/delete/${id}`);
    if (res.code === 200) {
      ElMessage.success('删除成功');
      getList();
    }
  });
};

// Excel批量导入
const handleImport = (file) => {
  const reader = new FileReader();
  reader.onload = async (e) => {
    const data = e.target.result;
    const workbook = XLSX.read(data, { type: 'binary' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const list = XLSX.utils.sheet_to_json(sheet);

    if (list.length === 0) return ElMessage.error('Excel无数据');

    const mappedList = list.map(item => ({
      name: item['景点名称'],
      type: item['类型'],
      area: item['所属区域'],
      lng: item['经度'],
      lat: item['纬度'],
      rating: item['评分'],
      hot_value: item['热度值'],
      address: item['地址'],
      description: item['描述']
    }));

    const res = await request.post('/scenic/batchAdd', { list: mappedList });
    if (res.code === 200) {
      ElMessage.success(res.msg);
      getList();
    }
  };
  reader.readAsBinaryString(file);
  return false;
};

// Excel导出
const handleExport = async () => {
  const res = await request.get('/scenic/all');
  if (res.code !== 200) return;

  const exportData = res.data.map(item => ({
    '景点名称': item.name,
    '类型': item.type,
    '所属区域': item.area,
    '经度': item.lng,
    '纬度': item.lat,
    '评分': item.rating,
    '热度值': item.hot_value,
    '地址': item.address,
    '描述': item.description
  }));

  const sheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, '武汉景点数据');
  XLSX.writeFile(workbook, '武汉市景点数据.xlsx');
};

onMounted(() => {
  getList();
});
</script>

<style scoped>
.admin-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}
.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}
</style>