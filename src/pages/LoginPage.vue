<template>
  <q-page class="flex flex-center">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Login</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit="handleLogin" class="q-gutter-md">
          <q-input
            filled
            v-model="loginForm.username"
            label="Username"
            type="text"
            lazy-rules
            :rules="[val => (val && val.length > 0) || 'Please type your username']"
          />

          <q-input
            filled
            v-model="loginForm.password"
            label="Password"
            type="password"
            lazy-rules
            :rules="[val => (val && val.length > 0) || 'Please type your password']"
          />

          <div>
            <q-btn label="Login" type="submit" color="primary"/>
            <q-btn label="Create New Business" to="/" color="secondary" flat class="q-ml-sm"/>
          </div>
        </q-form>
      </q-card-section>
    </q-card>

    <!-- Registration dialog removed -->
  </q-page>
</template>

<script>
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';

import { useQuasar } from 'quasar';

export default {
  name: 'LoginPage',
  setup() {
    const authStore = useAuthStore();

    const $q = useQuasar();

    const loginForm = ref({
      username: '', // Changed from email to username
      password: '',
    });

    // registerForm and showRegisterCard removed

    const handleLogin = async () => {
      try {
        await authStore.login(loginForm.value.username, loginForm.value.password); // Use username
        $q.notify({
          type: 'positive',
          message: 'Login successful!',
        });
        // Router will handle redirection based on user role from AuthStore
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: error.message,
        });
      }
    };

    // handleRegister function removed

    return {
      loginForm,
      handleLogin,
      // registerForm, showRegisterCard, handleRegister removed
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 400px;
}
</style>