import { createRouter, createWebHistory } from 'vue-router';
import { ElMessage } from 'element-plus'; // 新增：导入ElMessage

const routes = [
  { path: '/login', name: 'Login', component: () => import('../views/Login.vue') },
  { path: '/', name: 'MapIndex', component: () => import('../views/MapIndex.vue'), meta: { requireAuth: true } },
  { path: '/admin', name: 'Admin', component: () => import('../views/Admin.vue'), meta: { requireAuth: true, requireAdmin: true } }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('gis_token');
  const userRole = localStorage.getItem('gis_role');

  if (to.meta.requireAuth && !token) {
    ElMessage.warning('请先登录');
    next('/login');
  } else if (to.meta.requireAdmin && userRole !== 'admin') {
    ElMessage.warning('无管理员权限');
    next('/');
  } else {
    next();
  }
});

export default router;