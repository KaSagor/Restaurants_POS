<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="glossy">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          @click="leftDrawerOpen = !leftDrawerOpen"
          aria-label="Menu"
          icon="menu"
        />

        <q-toolbar-title>
          Restaurant Management Software
        </q-toolbar-title>

        <q-btn
          flat
          round
          dense
          :icon="isDarkMode ? 'light_mode' : 'dark_mode'"
          @click="toggleDarkMode"
        />

        <q-btn
          flat
          round
          dense
          icon="logout"
          @click="authStore.logout()"
          v-if="authStore.isAuthenticated"
        >
          <q-tooltip>Logout</q-tooltip>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      class="bg-grey-2"
    >
      <q-list>
        <q-item-label header>Navigation</q-item-label>

        <!-- Dashboard (All Authenticated Users) -->
        <q-item clickable v-ripple to="/dashboard" v-if="authStore.isAuthenticated">
          <q-item-section avatar>
            <q-icon name="dashboard" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Dashboard</q-item-label>
          </q-item-section>
        </q-item>

        <!-- Restaurant Setup (Super Admin Only) -->
        <q-item clickable v-ripple to="/restaurant-setup" v-if="authStore.isSuperAdmin">
          <q-item-section avatar>
            <q-icon name="settings" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Restaurant Setup</q-item-label>
          </q-item-section>
        </q-item>

        <!-- User Management (Admin & Super Admin Only) -->
        <q-item clickable v-ripple to="/users" v-if="authStore.isManagerOrSuperAdmin || authStore.isSuperAdmin">
          <q-item-section avatar>
            <q-icon name="people" />
          </q-item-section>
          <q-item-section>
            <q-item-label>User Management</q-item-label>
          </q-item-section>
        </q-item>

        <!-- Product Management (Admin & Super Admin Only) -->
        <q-item clickable v-ripple to="/products" v-if="authStore.isManagerOrSuperAdmin || authStore.isSuperAdmin">
          <q-item-section avatar>
            <q-icon name="fastfood" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Product Management</q-item-label>
          </q-item-section>
        </q-item>

        <!-- Stock Management (Manager & Super Admin Only) -->
        <q-item clickable v-ripple to="/stock" v-if="authStore.isManagerOrSuperAdmin">
          <q-item-section avatar>
            <q-icon name="store" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Stock Management</q-item-label>
          </q-item-section>
        </q-item>

        <!-- Category Management (Manager & Super Admin Only) -->
        <q-item clickable v-ripple to="/categories" v-if="authStore.isManagerOrSuperAdmin">
          <q-item-section avatar>
            <q-icon name="category" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Category Management</q-item-label>
          </q-item-section>
        </q-item>

        <!-- Order Page (All Authenticated Users) -->
        <q-item clickable v-ripple to="/order" v-if="authStore.isAuthenticated">
          <q-item-section avatar>
            <q-icon name="shopping_cart" />
          </q-item-section>
          <q-item-section>
            <q-item-label>New Order</q-item-label>
          </q-item-section>
        </q-item>

        <!-- Reports Page (Admin & Super Admin Only) -->
        <q-item clickable v-ripple to="/reports" v-if="authStore.isManagerOrSuperAdmin || authStore.isSuperAdmin">
          <q-item-section avatar>
            <q-icon name="bar_chart" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Reports</q-item-label>
          </q-item-section>
        </q-item>
        
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useQuasar, LocalStorage } from 'quasar'
import { useAuthStore } from './stores/auth'; // Import auth store

export default {
  name: 'LayoutDefault',

  setup () {
    const $q = useQuasar();
    const authStore = useAuthStore(); // Use auth store
    const leftDrawerOpen = ref(false);
    const isDarkMode = ref($q.dark.isActive);

    // Load dark mode preference from LocalStorage on mount
    onMounted(() => {
      const darkModePreference = LocalStorage.getItem('darkMode');
      if (darkModePreference !== null) {
        $q.dark.set(darkModePreference);
        isDarkMode.value = darkModePreference;
      }
    });

    const toggleDarkMode = () => {
      $q.dark.toggle();
      isDarkMode.value = $q.dark.isActive;
      LocalStorage.set('darkMode', isDarkMode.value);
    };

    return {
      leftDrawerOpen,
      isDarkMode,
      toggleDarkMode,
      authStore, // Expose auth store to template
    }
  }
}
</script>
