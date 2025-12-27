import { createRouter, createWebHistory } from 'vue-router';
import LoginPage from '../pages/LoginPage.vue';
import ShopCreationPage from '../pages/ShopCreationPage.vue';
import RestaurantSetupPage from '../pages/RestaurantSetupPage.vue';
import ProductManagementPage from '../pages/ProductManagementPage.vue';
import StockManagementPage from '../pages/StockManagementPage.vue';
import OrderPage from '../pages/OrderPage.vue';
import InvoicePage from '../pages/InvoicePage.vue';
import UserManagementPage from '../pages/UserManagementPage.vue';
import DashboardPage from '../pages/DashboardPage.vue';
import CategoryManagementPage from '../pages/CategoryManagementPage.vue';
import ReportsPage from '../pages/ReportsPage.vue';
import { useAuthStore } from '../stores/auth';
import { useRestaurantStore } from '../stores/restaurant';

const routes = [
  {
    path: '/',
    name: 'ShopCreation',
    component: ShopCreationPage,
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardPage,
    meta: { requiresAuth: true, requiresRole: ['Super Admin', 'Manager', 'Cashier'] }
  },
  {
    path: '/restaurant-setup',
    name: 'RestaurantSetup',
    component: RestaurantSetupPage,
    meta: { requiresAuth: true, requiresRole: ['Super Admin'] }
  },
  {
    path: '/products',
    name: 'ProductManagement',
    component: ProductManagementPage,
    meta: { requiresAuth: true, requiresRole: ['Manager', 'Super Admin'] }
  },
  {
    path: '/stock',
    name: 'StockManagement',
    component: StockManagementPage,
    meta: { requiresAuth: true, requiresRole: ['Manager', 'Super Admin'] }
  },
  {
    path: '/categories',
    name: 'CategoryManagement',
    component: CategoryManagementPage,
    meta: { requiresAuth: true, requiresRole: ['Manager', 'Super Admin'] }
  },
  {
    path: '/order',
    name: 'Order',
    component: OrderPage,
    meta: { requiresAuth: true, requiresRole: ['Cashier', 'Manager', 'Super Admin'] }
  },
  {
    path: '/invoice',
    name: 'Invoice',
    component: InvoicePage,
    meta: { requiresAuth: true, requiresRole: ['Manager', 'Super Admin'] }
  },
  {
    path: '/users',
    name: 'UserManagement',
    component: UserManagementPage,
    meta: { requiresAuth: true, requiresRole: ['Manager', 'Super Admin'] }
  },
  {
    path: '/reports',
    name: 'Reports',
    component: ReportsPage,
    meta: { requiresAuth: true, requiresRole: ['Manager', 'Super Admin'] }
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation Guard
router.beforeEach((to, from, next) => {
  // These stores must be defined inside the guard
  const authStore = useAuthStore();
  const restaurantStore = useRestaurantStore();

  const isAuthenticated = authStore.isAuthenticated;
  const userRole = authStore.currentUserRole;
  const restaurantExists = restaurantStore.hasRestaurantInfo;

  // If no restaurant is set up yet, force user to the creation page
  if (!restaurantExists && to.name !== 'ShopCreation') {
    return next({ name: 'ShopCreation' });
  }

  // This rule is removed to allow creating a new shop at any time.
  // if (restaurantExists && to.name === 'ShopCreation') {
  //   return next({ name: 'Login' });
  // }

  // Handle routes that require authentication
  if (to.meta.requiresAuth) {
    if (!isAuthenticated) {
      // Not authenticated, redirect to login
      return next({ name: 'Login' });
    }
    
    // Check role-based access
    if (to.meta.requiresRole && to.meta.requiresRole.length > 0) {
      if (!userRole || !to.meta.requiresRole.includes(userRole)) {
        // User does not have the required role, redirect to their dashboard
        return next({ name: 'Dashboard' });
      }
    }
  }

  // Prevent logged-in users from accessing login/creation pages
  if ((to.name === 'Login' || to.name === 'ShopCreation') && isAuthenticated) {
    return next({ name: 'Dashboard' });
  }

  next();
});

export default router;
