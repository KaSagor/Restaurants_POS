// src/stores/auth.js
import { defineStore } from 'pinia';
import router from '../router';

// Helper to generate a simple hash
function simpleHash(string) {
  let hash = 0;
  for (let i = 0; i < string.length; i++) {
    const char = string.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return hash.toString();
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    users: [],
    isLoggedIn: false,
  }),
  actions: {
    createUser(userData) {
      if (this.users.some(u => u.username === userData.username)) {
        throw new Error('User with this username already exists.');
      }
      const newUser = {
        id: Date.now(),
        username: userData.username,
        hashedPassword: simpleHash(userData.password), // Re-add hashing
        role: userData.role,
      };
      this.users.push(newUser);
    },

    async login(username, password) {
      const hashedPassword = simpleHash(password);
      const foundUser = this.users.find(u => u.username === username && u.hashedPassword === hashedPassword);

      if (foundUser) {
        this.user = { username: foundUser.username, role: foundUser.role, id: foundUser.id };
        this.isLoggedIn = true;
        if (router) {
          router.push('/dashboard');
        }
      } else {
        throw new Error('Invalid username or password.');
      }
    },

    async logout() {
      this.user = null;
      this.isLoggedIn = false;
      if (router) {
        router.push('/');
      }
    },
  },
  getters: {
    isAuthenticated: (state) => state.isLoggedIn,
    currentUser: (state) => state.user,
    currentUserRole: (state) => state.user ? state.user.role : null,
    isManagerOrSuperAdmin: (state) => state.user && (state.user.role === 'Manager' || state.user.role === 'Super Admin'),
    isSuperAdmin: (state) => state.user && state.user.role === 'Super Admin',
  },
  persist: true, // Enable persistence for this store
});