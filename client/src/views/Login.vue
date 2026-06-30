<template>
  <div class="login-container">
    <div class="login-box">
      <h2 class="title">武汉市景点WebGIS系统</h2>
      <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item>
          <el-radio-group v-model="loginForm.role">
            <el-radio value="user">普通用户</el-radio>
            <el-radio value="admin">管理员</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width:100%" @click="handleLogin">登录</el-button>
        </el-form-item>
        <div class="tip">没有账号？<span class="link" @click="showRegister = true">立即注册</span></div>
      </el-form>
    </div>

    <el-dialog v-model="showRegister" title="用户注册" width="400px">
      <el-form :model="registerForm" :rules="regRules" ref="regFormRef" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="registerForm.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="registerForm.password" type="password" />
        </el-form-item>
        <el-form-item label="确认密码" prop="rePassword">
          <el-input v-model="registerForm.rePassword" type="password" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRegister = false">取消</el-button>
        <el-button type="primary" @click="handleRegister">注册</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import request from '../utils/request';

const router = useRouter();
const loginFormRef = ref();
const regFormRef = ref();
const showRegister = ref(false);

const loginForm = reactive({ username: '', password: '', role: 'user' });
const registerForm = reactive({ username: '', password: '', rePassword: '' });

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
};
const regRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  rePassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: (rule, value, callback) => value !== registerForm.password ? callback(new Error('两次密码不一致')) : callback(), trigger: 'blur' }
  ]
};

const handleLogin = () => {
  loginFormRef.value.validate(async (valid) => {
    if (!valid) return;
    const res = await request.post('/auth/login', loginForm);
    if (res.code === 200) {
      localStorage.setItem('gis_token', res.data.token);
      localStorage.setItem('gis_role', res.data.userInfo.role);
      localStorage.setItem('gis_username', res.data.userInfo.username);
      ElMessage.success('登录成功');
      router.push('/');
    }
  });
};

const handleRegister = () => {
  regFormRef.value.validate(async (valid) => {
    if (!valid) return;
    const res = await request.post('/auth/register', {
      username: registerForm.username,
      password: registerForm.password,
      role: loginForm.role
    });
    if (res.code === 200) {
      ElMessage.success('注册成功，请登录');
      showRegister.value = false;
      loginForm.username = registerForm.username;
    }
  });
};
</script>

<style scoped>
.login-container {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-box {
  width: 420px;
  padding: 40px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
}
.title { text-align: center; margin-bottom: 30px; color: #333; }
.tip { text-align: center; color: #666; font-size: 14px; }
.link { color: #409eff; cursor: pointer; }
</style>