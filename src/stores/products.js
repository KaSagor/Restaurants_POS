// src/stores/products.js
import { defineStore } from 'pinia';
import { useStockStore } from './stock';

// --- Default Data ---
const defaultCategories = [
    { id: 1, name: 'Rice Items', parentId: null },
    { id: 2, name: 'Biryani', parentId: 1 },
    { id: 3, name: 'Kacchi', parentId: 2 },
    { id: 4, name: 'Chicken', parentId: 2 },
    { id: 5, name: 'Beef', parentId: 2 },
    { id: 6, name: 'Plain Rice', parentId: 1 },
    { id: 7, name: 'Vaat', parentId: 6 },
    { id: 8, name: 'Polao', parentId: 6 },
    { id: 9, name: 'Khichuri', parentId: 6 },
    { id: 10, name: 'Fried Rice', parentId: 1 },
    { id: 11, name: 'Egg', parentId: 10 },
    { id: 12, name: 'Chicken', parentId: 10 },
    { id: 13, name: 'Curry Items', parentId: null },
    { id: 14, name: 'Chicken', parentId: 13 },
    { id: 15, name: 'Curry', parentId: 14 },
    { id: 16, name: 'Bhuna', parentId: 14 },
    { id: 17, name: 'Fry', parentId: 14 },
    { id: 18, name: 'Beef', parentId: 13 },
    { id: 19, name: 'Curry', parentId: 18 },
    { id: 20, name: 'Bhuna', parentId: 18 },
    { id: 21, name: 'Fish Items', parentId: null },
    { id: 22, name: 'Ilish', parentId: 21 },
    { id: 23, name: 'Bhapa', parentId: 22 },
    { id: 24, name: 'Fry', parentId: 22 },
    { id: 25, name: 'Meat Items', parentId: null },
    { id: 26, name: 'Chicken', parentId: 25 },
    { id: 27, name: 'Grill', parentId: 26 },
    { id: 28, name: 'BBQ', parentId: 26 },
    { id: 29, name: 'Snacks', parentId: null },
    { id: 30, name: 'Fried Items', parentId: 29 },
    { id: 31, name: 'Singara', parentId: 30 },
    { id: 32, name: 'Samosa', parentId: 30 },
    { id: 33, name: 'Fast Food', parentId: 29 },
    { id: 34, name: 'Burger', parentId: 33 },
    { id: 35, name: 'Fries', parentId: 33 },
    { id: 36, name: 'Bread', parentId: null },
    { id: 37, name: 'Paratha', parentId: 36 },
    { id: 38, name: 'Plain', parentId: 37 },
    { id: 39, name: 'Egg', parentId: 37 },
    { id: 40, name: 'Drinks', parentId: null },
    { id: 41, name: 'Soft Drinks', parentId: 40 },
    { id: 42, name: 'Coke', parentId: 41 },
    { id: 43, name: 'Sprite', parentId: 41 },
    { id: 44, name: 'Local Drinks', parentId: 40 },
    { id: 45, name: 'Borhani', parentId: 44 },
    { id: 46, name: 'Lassi', parentId: 44 },
    { id: 47, name: 'Desserts', parentId: null },
    { id: 48, name: 'Traditional', parentId: 47 },
    { id: 49, name: 'Mishti Doi', parentId: 48 },
    { id: 50, name: 'Firni', parentId: 48 },
    { id: 51, name: 'Ice Cream', parentId: 47 },
    { id: 52, name: 'Vanilla', parentId: 51 },
    { id: 53, name: 'Chocolate', parentId: 51 },
];


export const useProductStore = defineStore('products', {
  state: () => ({
    products: [],
    // Initialize with default categories if the store is empty
    categories: defaultCategories, 
  }),
  actions: {
    // --- Product Management ---
    addProduct(productData) {
      const stockStore = useStockStore();
      const newProduct = {
        id: Date.now(),
        ...productData,
      };
      this.products.push(newProduct);
      stockStore.initializeStock(newProduct.id);
      return newProduct;
    },

    updateProduct(updatedProduct) {
      const index = this.products.findIndex(p => p.id === updatedProduct.id);
      if (index !== -1) {
        this.products[index] = { ...this.products[index], ...updatedProduct };
      }
    },

    deleteProduct(productId) {
      const stockStore = useStockStore();
      this.products = this.products.filter(p => p.id !== productId);
      stockStore.removeStock(productId);
    },

    // --- Category Management ---
    addCategory(categoryData) {
      this.categories.push({
        id: Date.now(),
        name: categoryData.name,
        parentId: categoryData.parentId,
      });
    },

    updateCategory(categoryData) {
      const index = this.categories.findIndex(c => c.id === categoryData.id);
      if (index !== -1) {
        this.categories[index].name = categoryData.name;
        this.categories[index].parentId = categoryData.parentId;
      }
    },

    deleteCategory(categoryId) {
      // Prevent deletion if category has children or is assigned to products
      if (this.categories.some(c => c.parentId === categoryId)) {
        throw new Error('Cannot delete a category that has sub-categories.');
      }
      if (this.products.some(p => p.categoryId === categoryId)) {
        throw new Error('Cannot delete a category that is assigned to products.');
      }
      this.categories = this.categories.filter(c => c.id !== categoryId);
    },

    // --- Category Helpers ---
    getCategoryById(id) {
        return this.categories.find(c => c.id === id);
    },

    getCategoryPath(categoryId) {
        const path = [];
        let currentCat = this.getCategoryById(categoryId);
        while (currentCat) {
            path.unshift(currentCat.name);
            currentCat = this.getCategoryById(currentCat.parentId);
        }
        return path.join(' > ');
    }
  },
  getters: {
    totalProducts: (state) => state.products.length,
    getProductById: (state) => (id) => state.products.find(p => p.id === id),
    allCategories: (state) => state.categories,

    // Getter to create a flattened, indented list for <q-select>
    categoryOptions: (state) => {
      const options = [];
      const buildOptions = (parentId = null, depth = 0) => {
        const children = state.categories.filter(c => c.parentId === parentId);
        children.forEach(child => {
          options.push({
            label: `${'--'.repeat(depth)} ${child.name}`,
            value: child.id,
            disable: state.categories.some(c => c.parentId === child.id), // Disable parents
          });
          buildOptions(child.id, depth + 1);
        });
      };
      buildOptions();
      return options;
    },
  },
  persist: {
    // Custom hydration to merge default categories with persisted state
    // This ensures new default categories are added if the app is updated
    // while preserving user's existing categories.
    // NOTE: This advanced usage requires pinia-plugin-persistedstate v3.1+
    // For simplicity in this context, we will rely on the default state initialization.
    // A simpler 'persist: true' will just load whatever is in storage, overwriting defaults.
    // The provided state() function handles the initial seed correctly for a first run.
    paths: ['products', 'categories'],
  },
});
