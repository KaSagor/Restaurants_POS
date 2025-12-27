<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">User Management</div>
        <div class="text-subtitle2 text-center text-grey">Manage application users and their roles</div>
      </q-card-section>

      <q-card-section>
        <div v-if="authStore.isSuperAdmin || authStore.isAdmin">
          <q-form @submit="handleCreateUser" class="q-gutter-md">
            <q-input
              filled
              v-model="newUser.username"
              label="Username"
              lazy-rules
              :rules="[val => (val && val.length > 0) || 'Please enter a username']"
            />
            <q-input
              filled
              v-model="newUser.password"
              label="Password"
              type="password"
              lazy-rules
              :rules="[val => (val && val.length > 0) || 'Please enter a password']"
            />
            <q-select
              filled
              v-model="newUser.role"
              label="Role"
              :options="availableRoles"
              lazy-rules
              :rules="[val => (val && val.length > 0) || 'Please select a role']"
            />
            <div>
              <q-btn label="Create User" type="submit" color="primary"/>
            </div>
          </q-form>
        </div>
        <div v-else class="text-center text-negative">
          You do not have permission to create users.
        </div>
      </q-card-section>

      <q-separator spaced />

      <q-card-section>
        <div class="text-h6">Existing Users</div>
        <q-list bordered separator class="q-mt-md">
          <q-item v-for="user in authStore.users" :key="user.id">
            <q-item-section>
              <q-item-label>{{ user.username }}</q-item-label>
              <q-item-label caption>{{ user.role }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <!-- Potentially add edit/delete actions here, respecting roles -->
            </q-item-section>
          </q-item>
          <q-item v-if="authStore.users.length === 0">
            <q-item-section class="text-center text-grey">No users found.</q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script>
import { ref, computed } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useQuasar } from 'quasar';

export default {
  name: 'UserManagementPage',
  setup() {
    const authStore = useAuthStore();
    const $q = useQuasar();

    const newUser = ref({
      username: '',
      password: '',
      role: '',
    });

    const availableRoles = computed(() => {
      if (authStore.isSuperAdmin) {
        return ['Manager', 'Cashier'];
      } else if (authStore.isManagerOrSuperAdmin) { // Using the new getter name
        return ['Cashier'];
      }
      return [];
    });

    const handleCreateUser = () => {
      try {
        authStore.createUser(newUser.value);
        $q.notify({
          type: 'positive',
          message: `User "${newUser.value.username}" created successfully!`,
        });
        // Clear form
        newUser.value = { username: '', password: '', role: '' };
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: error.message,
        });
      }
    };

    return {
      authStore,
      newUser,
      availableRoles,
      handleCreateUser,
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 800px;
  margin: 20px auto;
}
</style>