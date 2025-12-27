<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Product Management</div>
        <div class="text-subtitle2 text-center text-grey">Define products, variants, and categories</div>
      </q-card-section>

      <q-card-section>
        <q-input
          filled
          v-model="searchTerm"
          label="Search Products (Name or Category)"
          class="q-mb-md"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>

        <div class="row q-col-gutter-md">
          <!-- Add New Product Card/Form -->
          <div class="col-xs-12 col-sm-6 col-md-4 col-lg-3">
            <q-card flat bordered class="q-pa-md flex flex-center" style="min-height: 200px;">
              <q-btn icon="add" label="Add New Product" color="primary" @click="openAddProductDialog" />
            </q-card>
          </div>

          <!-- Product Cards -->
          <div
            class="col-xs-12 col-sm-6 col-md-4 col-lg-3"
            v-for="product in filteredProducts"
            :key="product.id"
          >
            <q-card flat bordered>
              <q-card-section>
                <div class="text-h6">{{ product.name }}</div>
                <div class="text-subtitle2">{{ productStore.getCategoryPath(product.categoryId) }}</div>
              </q-card-section>
              <q-separator />
              <q-card-section>
                <div>Selling Unit: {{ product.sellingUnit }}</div>
                <div>Stock Unit: {{ product.stockUnit }} ({{ product.unitConversion }} {{ product.sellingUnit }} / {{ product.stockUnit }})</div>
                <div v-if="product.variants && product.variants.length > 0">
                  <span class="text-weight-bold">Variants:</span>
                  <q-list dense>
                    <q-item v-for="variant in product.variants" :key="variant.id">
                      <q-item-section>{{ variant.name }} (Consumes {{ variant.stockConsumedFactor }} {{ product.sellingUnit }})</q-item-section>
                    </q-item>
                  </q-list>
                </div>
              </q-card-section>
              <q-card-actions align="right">
                <q-btn flat round icon="edit" color="secondary" @click="editProduct(product)" />
                <q-btn flat round icon="delete" color="negative" @click="deleteProduct(product.id)" />
              </q-card-actions>
            </q-card>
          </div>
        </div>
        <div v-if="filteredProducts.length === 0 && searchTerm.length > 0" class="q-mt-md text-center text-grey">
          No products found matching "{{ searchTerm }}".
        </div>
      </q-card-section>
    </q-card>

    <!-- Add/Edit Product Dialog -->
    <q-dialog v-model="showAddProductDialog" persistent>
      <q-card style="width: 700px; max-width: 80vw;">
        <q-card-section>
          <div class="text-h6 text-center">{{ editingProduct ? 'Edit Product' : 'Add New Product' }}</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="saveProduct" class="q-gutter-md">
            <q-input
              filled
              v-model="currentProduct.name"
              label="Product Name"
              lazy-rules
              :rules="[val => !!val || 'Please type product name']"
            />
            <q-select
              filled
              v-model="currentProduct.categoryId"
              :options="productStore.categoryOptions"
              label="Category"
              emit-value
              map-options
              lazy-rules
              :rules="[val => val !== null || 'Please select a category']"
            />
            <q-input
              filled
              v-model="currentProduct.picture"
              label="Picture URL (Optional)"
            />
            <q-input
              filled
              v-model="currentProduct.sellingUnit"
              label="Selling Unit (e.g., Plate)"
              lazy-rules
              :rules="[val => !!val || 'Please type selling unit']"
            />
            <q-input
              filled
              v-model="currentProduct.stockUnit"
              label="Stock Unit (e.g., Bowl)"
              lazy-rules
              :rules="[val => !!val || 'Please type stock unit']"
            />
            <q-input
              filled
              v-model.number="currentProduct.unitConversion"
              label="Unit Conversion (e.g., 10 for 1 Bowl = 10 Plates)"
              type="number"
              min="0.01"
              step="0.01"
              lazy-rules
              :rules="[val => val !== null && val > 0 || 'Please type a valid conversion factor']"
            />

            <q-separator spaced />
            <div class="text-h6">Variants</div>
            <div v-for="(variant, index) in currentProduct.variants" :key="index" class="row q-col-gutter-sm q-mb-sm items-center">
              <q-input
                filled
                v-model="variant.name"
                label="Variant Name"
                class="col-grow"
                lazy-rules
                :rules="[val => !!val || 'Required']"
              />
              <q-input
                filled
                v-model.number="variant.stockConsumedFactor"
                label="Selling Unit Factor (e.g., 0.5 for Half, 1 for Full)"
                type="number"
                min="0.01"
                step="0.01"
                class="col-grow"
                lazy-rules
                :rules="[val => val !== null && val > 0 || 'Required']"
              />
              <q-btn round dense flat icon="delete" color="negative" @click="removeVariant(index)" />
            </div>
            <q-btn label="Add Variant" icon="add" color="secondary" flat @click="addVariant" />

            <div>
              <q-btn label="Save" type="submit" color="primary"/>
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
import { useQuasar } from 'quasar';

export default {
  name: 'ProductManagementPage',
  setup() {
    const productStore = useProductStore();
    const $q = useQuasar();

    const showAddProductDialog = ref(false);
    const getNewProductObject = () => ({
      id: null,
      name: '',
      categoryId: null,
      picture: '',
      sellingUnit: 'Piece',
      stockUnit: 'Piece',
      unitConversion: 1,
      variants: [{ id: Date.now(), name: 'Default', stockConsumedFactor: 1 }],
    });

    const currentProduct = ref(getNewProductObject());
    const editingProduct = ref(false);
    const searchTerm = ref('');

    const filteredProducts = computed(() => {
      if (!searchTerm.value) {
        return productStore.products;
      }
      const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
      return productStore.products.filter(product =>
        product.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        productStore.getCategoryPath(product.categoryId).toLowerCase().includes(lowerCaseSearchTerm)
      );
    });

    const addVariant = () => {
      currentProduct.value.variants.push({
        id: Date.now() + Math.random().toString(36).substring(2, 9),
        name: '',
        stockConsumedFactor: 1,
      });
    };

    const removeVariant = (index) => {
      if (currentProduct.value.variants.length > 1) {
        currentProduct.value.variants.splice(index, 1);
      } else {
        $q.notify({ type: 'negative', message: 'A product must have at least one variant.' });
      }
    };
    
    const openAddProductDialog = () => {
      cancelEdit(); // Reset form before showing
      showAddProductDialog.value = true;
    }

    const editProduct = (product) => {
      editingProduct.value = true;
      currentProduct.value = JSON.parse(JSON.stringify(product)); // Deep copy to avoid reactivity issues
      showAddProductDialog.value = true;
    };

    const saveProduct = () => {
      if (editingProduct.value) {
        productStore.updateProduct(currentProduct.value);
        $q.notify({
          type: 'positive',
          message: 'Product updated successfully!',
        });
      } else {
        productStore.addProduct(currentProduct.value);
        $q.notify({
          type: 'positive',
          message: 'Product added successfully!',
        });
      }
      cancelEdit();
    };

    const deleteProduct = (id) => {
      $q.dialog({
        title: 'Confirm',
        message: 'Would you like to delete this product? This will also remove associated stock.',
        cancel: true,
        persistent: true,
      }).onOk(() => {
        productStore.deleteProduct(id);
        $q.notify({
          type: 'positive',
          message: 'Product deleted successfully!',
        });
      });
    };

    const cancelEdit = () => {
      showAddProductDialog.value = false;
      editingProduct.value = false;
      currentProduct.value = getNewProductObject();
    };

    return {
      productStore,
      showAddProductDialog,
      currentProduct,
      editingProduct,
      searchTerm,
      filteredProducts,
      addVariant,
      removeVariant,
      openAddProductDialog,
      editProduct,
      saveProduct,
      deleteProduct,
      cancelEdit,
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 1200px;
  margin: 20px auto;
}
</style>