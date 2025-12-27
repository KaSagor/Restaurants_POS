// src/stores/accounting.js
import { defineStore } from 'pinia';

export const useAccountingStore = defineStore('accounting', {
  state: () => ({
    expenses: [], // Stores expense records
    // Example expense:
    // {
    //   id: 1,
    //   date: '2025-12-23T12:00:00Z',
    //   description: 'Rent Payment',
    //   amount: 1500,
    // }
    productWaste: [], // Stores product waste records
    // Example waste:
    // {
    //   id: 1,
    //   date: '2025-12-23T12:05:00Z',
    //   productId: 123,
    //   quantityWasted: 0.5, // in bulk units
    //   reason: 'Spoiled',
    // }
  }),
  actions: {
    addExpense(expenseData) {
      this.expenses.push({
        id: Date.now(),
        date: new Date().toISOString(),
        ...expenseData,
      });
    },
    addWasteRecord(wasteData) {
      this.productWaste.push({
        id: Date.now(),
        date: new Date().toISOString(),
        ...wasteData,
      });
    },
  },
  getters: {
    allExpenses: (state) => state.expenses,
    allProductWaste: (state) => state.productWaste,
  },
  persist: true,
});
