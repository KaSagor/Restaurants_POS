// src/stores/stock.js
import { defineStore } from 'pinia';

export const useStockStore = defineStore('stock', {
  state: () => ({
    // Stores stock for each product
    // Example stock item:
    // {
    //   productId: 1,
    //   quantityInStock: 50, // in bulk units (e.g., 50 Bowls)
    //   currentSellingPrice: 25, // per base unit (e.g., $25 per Plate)
    //   lowStockThreshold: 10, // in bulk units (e.g., alert if less than 10 Bowls)
    // }
    stockItems: [],
  }),
  actions: {
    // Initialize stock for a new product
    initializeStock(productId) {
      if (!this.stockItems.some(item => item.productId === productId)) {
        this.stockItems.push({
          productId: productId,
          quantityInStock: 0,
          currentSellingPrice: 0,
          lowStockThreshold: 0,
        });
      }
    },

    // Remove stock entry when a product is deleted
    removeStock(productId) {
      this.stockItems = this.stockItems.filter(item => item.productId !== productId);
    },

    // Update quantity and/or selling price and threshold
    updateStock(productId, newQuantity, newPrice, newThreshold) {
      const stock = this.stockItems.find(item => item.productId === productId);
      if (stock) {
        if (newQuantity !== undefined) stock.quantityInStock = newQuantity;
        if (newPrice !== undefined) stock.currentSellingPrice = newPrice;
        if (newThreshold !== undefined) stock.lowStockThreshold = newThreshold;
      } else {
        // If updating a non-existent stock, create it (e.g., after product creation)
        this.stockItems.push({
          productId: productId,
          quantityInStock: newQuantity !== undefined ? newQuantity : 0,
          currentSellingPrice: newPrice !== undefined ? newPrice : 0,
          lowStockThreshold: newThreshold !== undefined ? newThreshold : 0,
        });
      }
    },

    // Deduct stock after a sale
    deductStock(productId, quantityToDeductInBulkUnits) {
      const stock = this.stockItems.find(item => item.productId === productId);
      if (stock) {
        stock.quantityInStock -= quantityToDeductInBulkUnits;
        if (stock.quantityInStock < 0) stock.quantityInStock = 0; // Prevent negative stock
      }
    },

    // Refill stock
    refillStock(productId, quantityToRefillInBulkUnits) {
      const stock = this.stockItems.find(item => item.productId === productId);
      if (stock) {
        stock.quantityInStock += quantityToRefillInBulkUnits;
      }
    },
  },
  getters: {
    getStockByProductId: (state) => (productId) => state.stockItems.find(item => item.productId === productId),
    lowStockAlerts: (state) => {
      // This getter will be enhanced in a later step when we implement alerts
      return state.stockItems.filter(item => item.quantityInStock <= item.lowStockThreshold && item.lowStockThreshold > 0);
    },
  },
  persist: true,
});
