<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Category Management</div>
        <div class="text-subtitle2 text-center text-grey">Organize your product categories</div>
      </q-card-section>

      <q-card-section>
        <q-btn label="Add New Category" color="primary" icon="add" @click="openAddDialog()" class="q-mb-md" />
        
        <q-tree
          :nodes="categoryTree"
          node-key="id"
          label-key="name"
          v-if="categoryTree.length > 0"
        >
          <template v-slot:default-header="prop">
            <div class="row items-center">
              <div class="text-weight-bold">{{ prop.node.name }}</div>
              <div class="q-ml-md">
                <q-btn flat round dense icon="edit" color="secondary" @click.stop="openEditDialog(prop.node)" />
                <q-btn flat round dense icon="delete" color="negative" @click.stop="confirmDelete(prop.node)" />
              </div>
            </div>
          </template>
        </q-tree>
        <div v-else class="text-center text-grey q-mt-md">
          No categories found. Click "Add New Category" to start.
        </div>
      </q-card-section>
    </q-card>

    <!-- Add/Edit Category Dialog -->
    <q-dialog v-model="showCategoryDialog" persistent>
      <q-card style="width: 500px; max-width: 80vw;">
        <q-card-section>
          <div class="text-h6">{{ isEditing ? 'Edit Category' : 'Add New Category' }}</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="saveCategory" class="q-gutter-md">
            <q-input
              filled
              v-model="currentCategory.name"
              label="Category Name"
              lazy-rules
              :rules="[val => !!val || 'Name is required']"
            />
            <q-select
              filled
              v-model="currentCategory.parentId"
              :options="parentCategoryOptions"
              label="Parent Category (optional)"
              emit-value
              map-options
              clearable
            />
            <div>
              <q-btn label="Save" type="submit" color="primary" />
              <q-btn label="Cancel" flat color="secondary" class="q-ml-sm" @click="showCategoryDialog = false" />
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
  name: 'CategoryManagementPage',
  setup() {
    const productStore = useProductStore();
    const $q = useQuasar();

    const showCategoryDialog = ref(false);
    const isEditing = ref(false);
    const currentCategory = ref({
      id: null,
      name: '',
      parentId: null,
    });

    const categoryTree = computed(() => {
      const categories = productStore.allCategories;
      const map = {};
      const roots = [];

      if (!categories) return [];

      categories.forEach(cat => {
        map[cat.id] = { ...cat, children: [] };
      });

      categories.forEach(cat => {
        if (cat.parentId && map[cat.parentId]) {
          map[cat.parentId].children.push(map[cat.id]);
        } else {
          roots.push(map[cat.id]);
        }
      });
      return roots;
    });

    const parentCategoryOptions = computed(() => {
      // Use the flat, indented options from the store, but add a "None" option
      return [
        { label: 'None (Top-Level Category)', value: null },
        ...productStore.categoryOptions.filter(opt => {
          // When editing, don't allow a category to be its own parent
          return !isEditing.value || opt.value !== currentCategory.value.id;
        })
      ];
    });

    const openAddDialog = (parentId = null) => {
      isEditing.value = false;
      currentCategory.value = { id: null, name: '', parentId: parentId };
      showCategoryDialog.value = true;
    };

    const openEditDialog = (node) => {
      isEditing.value = true;
      currentCategory.value = { id: node.id, name: node.name, parentId: node.parentId };
      showCategoryDialog.value = true;
    };

    const saveCategory = () => {
      try {
        if (isEditing.value) {
          productStore.updateCategory(currentCategory.value);
          $q.notify({ type: 'positive', message: 'Category updated!' });
        } else {
          productStore.addCategory(currentCategory.value);
          $q.notify({ type: 'positive', message: 'Category added!' });
        }
        showCategoryDialog.value = false;
      } catch (error) {
        $q.notify({ type: 'negative', message: error.message });
      }
    };

    const confirmDelete = (node) => {
      $q.dialog({
        title: 'Confirm Delete',
        message: `Are you sure you want to delete the category "${node.name}"?`,
        cancel: true,
        persistent: true
      }).onOk(() => {
        try {
          productStore.deleteCategory(node.id);
          $q.notify({ type: 'positive', message: `Category "${node.name}" deleted.` });
        } catch (error) {
          $q.notify({ type: 'negative', message: error.message });
        }
      });
    };

    return {
      productStore,
      showCategoryDialog,
      isEditing,
      currentCategory,
      categoryTree,
      parentCategoryOptions,
      openAddDialog,
      openEditDialog,
      saveCategory,
      confirmDelete,
    };
  }
}
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 800px;
  margin: 20px auto;
}
</style>