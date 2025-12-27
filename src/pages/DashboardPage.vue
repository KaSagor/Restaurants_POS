<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Dashboard</div>
        <div class="text-subtitle2 text-center text-grey">Welcome, {{ authStore.currentUser ? authStore.currentUser.username : 'Guest' }} ({{ authStore.currentUserRole }})</div>
      </q-card-section>

      <q-separator spaced />

      <q-card-section v-if="authStore.isSuperAdmin">
        <div class="text-h6">Super Admin Actions</div>
        <div class="q-gutter-md q-mt-sm">
          <q-btn label="Restaurant Setup" color="primary" to="/restaurant-setup" icon="settings" />
          <q-btn label="Manage Admins" color="secondary" to="/users" icon="people" />
        </div>
        <q-separator spaced class="q-mt-md" />
      </q-card-section>

      <q-card-section isManagerOrSuperAdmin>
        <div class="text-h6">Admin Overview</div>
        <div class="q-gutter-md q-mt-sm">
          <q-btn label="Manage Products" color="primary" to="/products" icon="fastfood" /> <!-- Updated to /products -->
          <q-btn label="Manage Stock" color="primary" to="/stock" icon="store" />
          <q-btn label="Manage Categories" color="primary" to="/categories" icon="category" /> <!-- New /stock route -->
          <q-btn label="Manage Cashiers" color="secondary" to="/users" icon="person_add" />
          <q-btn label="View Reports" color="accent" to="/reports" icon="bar_chart" /> <!-- New /reports route -->
        </div>
        <q-separator spaced class="q-mt-md" />
      </q-card-section>

      <q-card-section v-if="authStore.isAuthenticated">
        <div class="text-h6">Quick Actions</div>
        <div class="q-gutter-md q-mt-sm">
          <q-btn label="Start New Order" color="positive" to="/order" icon="add_shopping_cart" />
          <q-btn label="View Invoices" color="info" to="/invoice" icon="receipt" v-if="authStore.isAdmin || authStore.isSuperAdmin" />
        </div>
      </q-card-section>

      <!-- Low Stock Alerts -->
      <q-card-section v-if="authStore.isAdmin || authStore.isSuperAdmin">
        <div class="text-h6">Alerts</div>
        <q-list bordered separator class="q-mt-md">
          <template v-if="lowStockProducts.length > 0">
            <q-item v-for="item in lowStockProducts" :key="item.productId">
              <q-item-section avatar>
                <q-icon color="warning" name="warning" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Low Stock Alert: {{ item.productName }} ({{ item.quantityInStock }} {{ item.stockUnit }} left)</q-item-label>
                <q-item-label caption>Threshold: {{ item.lowStockThreshold }} {{ item.stockUnit }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn flat round icon="add" color="primary" @click="goToStockManagement" />
              </q-item-section>
            </q-item>
          </template>
          <q-item v-else>
            <q-item-section class="text-center text-grey">No low stock alerts.</q-item-section>
          </q-item>
        </q-list>
      </q-card-section>

    </q-card>
  </q-page>
</template>

<script>
import { computed } from 'vue'; // Added computed
import { useAuthStore } from '../stores/auth';
import { useProductStore } from '../stores/products'; // Added
import { useStockStore } from '../stores/stock';     // Added
import { useRouter } from 'vue-router'; // Added

export default {
  name: 'DashboardPage',
  setup() {
    const authStore = useAuthStore();
    const productStore = useProductStore(); // Added
    const stockStore = useStockStore();     // Added
    const router = useRouter(); // Added

    const lowStockProducts = computed(() => {
      return stockStore.lowStockAlerts.map(stockItem => {
        const product = productStore.getProductById(stockItem.productId);
        return {
          productId: stockItem.productId,
          productName: product ? product.name : 'Unknown Product',
          quantityInStock: stockItem.quantityInStock,
          stockUnit: product ? product.stockUnit : '',
          lowStockThreshold: stockItem.lowStockThreshold,
        };
      });
    });

    const goToStockManagement = () => {
      router.push('/stock'); // Navigate to stock management page
    };

    return {
      authStore,
      lowStockProducts, // Exposed
      goToStockManagement, // Exposed
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 900px;
  margin: 20px auto;
}
</style>