// src/stores/customers.js
import { defineStore } from 'pinia';

export const useCustomerStore = defineStore('customers', {
  state: () => ({
    // Stores customer profiles
    // Example customer:
    // {
    //   id: 1,
    //   name: 'John Doe',
    //   phone: '123-456-7890', // Primary key
    //   address: '123 Main St',
    //   email: 'john.doe@example.com',
    //   totalOrders: 5,
    //   lastOrderDate: '2025-12-23T10:00:00Z',
    // }
    customers: [],
  }),
  actions: {
    addCustomer(customerData) {
      if (this.customers.some(c => c.phone === customerData.phone)) {
        throw new Error('Customer with this phone number already exists.');
      }
      const newCustomer = {
        id: Date.now(),
        ...customerData,
        totalOrders: 0,
        lastOrderDate: null,
      };
      this.customers.push(newCustomer);
      return newCustomer;
    },

    updateCustomer(updatedCustomer) {
      const index = this.customers.findIndex(c => c.id === updatedCustomer.id);
      if (index !== -1) {
        this.customers[index] = { ...this.customers[index], ...updatedCustomer };
      }
    },

    getCustomerByPhone(phone) {
      return this.customers.find(c => c.phone === phone);
    },

    getCustomerById(id) {
      return this.customers.find(c => c.id === id);
    },

    // Action to update customer stats after an order (will be called from OrderStore)
    updateCustomerStats(customerId, orderDate) {
      const customer = this.getCustomerById(customerId);
      if (customer) {
        customer.totalOrders = (customer.totalOrders || 0) + 1;
        customer.lastOrderDate = orderDate;
      }
    },
  },
  getters: {
    allCustomers: (state) => state.customers,
  },
  persist: true,
});
