<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Stock Management</div>
        <div class="text-subtitle2 text-center text-grey">Manage inventory levels and selling prices</div>
      </q-card-section>

      <q-card-section>
        <q-input
          filled
          v-model="searchTerm"
          label="Search Products"
          class="q-mb-md"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>

        <q-list bordered separator>
          <q-item-label header>Products in Stock</q-item-label>
          <q-item v-for="product in filteredProducts" :key="product.id">
            <q-item-section avatar>
              <q-avatar v-if="product.picture" rounded>
                <img :src="product.picture" alt="Product Image">
              </q-avatar>
              <q-icon v-else name="fastfood" />
            </q-item-section>

            <q-item-section>
              <q-item-label>{{ product.name }}</q-item-label>
              <q-item-label caption>{{ productStore.getCategoryPath(product.categoryId) }}</q-item-label>
              <q-item-label caption>Selling Unit: {{ product.sellingUnit }} | Stock Unit: {{ product.stockUnit }}</q-item-label>
            </q-item-section>

            <q-item-section side>
              <q-btn flat round icon="edit" color="primary" @click="editStock(product)" />
            </q-item-section>
          </q-item>
          <q-item v-if="filteredProducts.length === 0">
            <q-item-section class="text-center text-grey">No products found or in stock.</q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>

    <!-- Edit Stock Dialog -->
    <q-dialog v-model="showEditStockDialog" persistent>
      <q-card class="my-card">
        <q-card-section>
          <div class="text-h6 text-center">Edit Stock for {{ currentProduct.name }}</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="saveStockChanges" class="q-gutter-md">
            <q-input
              filled
              v-model.number="currentStock.quantityInStock"
              :label="`Quantity in Stock (${currentProduct.stockUnit})`"
              type="number"
              min="0"
              step="any"
              lazy-rules
              :rules="[val => val !== null || 'Required']"
            />
            <q-input
              filled
              v-model.number="currentStock.currentSellingPrice"
              :label="`Current Selling Price per ${currentProduct.sellingUnit}`"
              type="number"
              min="0"
              step="0.01"
              lazy-rules
              :rules="[val => val !== null || 'Required']"
            />
            <q-input
              filled
              v-model.number="currentStock.lowStockThreshold"
              :label="`Low Stock Threshold (${currentProduct.stockUnit})`"
              type="number"
              min="0"
              step="any"
              lazy-rules
              :rules="[val => val !== null || 'Required']"
            />

            <div>
              <q-btn label="Save Changes" type="submit" color="primary"/>
              <q-btn label="Cancel" color="secondary" flat class="q-ml-sm" @click="cancelEdit" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { ref, computed } from 'vue';
import { useProductStore } from '../stores/products';
import { useStockStore } from '../stores/stock';
import { useQuasar } from 'quasar';

export default {
  name: 'StockManagementPage',
  setup() {
    const productStore = useProductStore();
    const stockStore = useStockStore();
    const $q = useQuasar();

    const searchTerm = ref('');
    const showEditStockDialog = ref(false);
    const currentProduct = ref(null); // The product being edited
    const currentStock = ref({ // The stock details of the product being edited
      productId: null,
      quantityInStock: 0,
      currentSellingPrice: 0,
      lowStockThreshold: 0,
    });

    // Combine products with their stock information
    const allProductsWithStock = computed(() => {
      return productStore.products.map(product => {
        const stock = stockStore.getStockByProductId(product.id) || {
          productId: product.id,
          quantityInStock: 0,
          currentSellingPrice: 0,
          lowStockThreshold: 0,
        };
        return { ...product, ...stock };
      });
    });

    const filteredProducts = computed(() => {
      if (!searchTerm.value) {
        return allProductsWithStock.value;
      }
      const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
      return allProductsWithStock.value.filter(p =>
        p.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        productStore.getCategoryPath(p.categoryId).toLowerCase().includes(lowerCaseSearchTerm)
      );
    });

    const editStock = (product) => {
      currentProduct.value = product;
      // Deep copy stock data to avoid direct mutation
      currentStock.value = { ...stockStore.getStockByProductId(product.id) };
      showEditStockDialog.value = true;
    };

    const saveStockChanges = () => {
      try {
        stockStore.updateStock(
          currentStock.value.productId,
          currentStock.value.quantityInStock,
          currentStock.value.currentSellingPrice,
          currentStock.value.lowStockThreshold
        );
        $q.notify({
          type: 'positive',
          message: 'Stock updated successfully!',
        });
        showEditStockDialog.value = false;
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: error.message,
        });
      }
    };

    const cancelEdit = () => {
      showEditStockDialog.value = false;
    };

    return {
      productStore, // Expose productStore for categoryPath getter
      searchTerm,
      filteredProducts,
      showEditStockDialog,
      currentProduct,
      currentStock,
      editStock,
      saveStockChanges,
      cancelEdit,
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 1000px;
  margin: 20px auto;
}
</style>