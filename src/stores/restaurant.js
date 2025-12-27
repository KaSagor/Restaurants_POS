// src/stores/restaurant.js
import { defineStore } from 'pinia';

export const useRestaurantStore = defineStore('restaurant', {
  state: () => ({
    restaurant: null, // Stores the restaurant information object
  }),
  actions: {
    setRestaurantInfo(info) {
      this.restaurant = { ...info };
      // The localStoragePlugin will automatically persist this change
    },
    getRestaurantInfo() {
      return this.restaurant;
    },
  },
  getters: {
    hasRestaurantInfo: (state) => !!state.restaurant,
  },
  persist: true,
});
