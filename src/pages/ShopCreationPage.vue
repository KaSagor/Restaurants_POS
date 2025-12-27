<template>
  <q-page class="flex flex-center bg-grey-2">
    <q-card class="my-card" flat bordered>
      <q-card-section>
        <div class="text-h4 text-center text-primary">Create Your Restaurant</div>
        <div class="text-subtitle1 text-center text-grey">Let's get your business set up.</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit="handleShopCreation" class="q-gutter-md">
          <div class="text-h6 q-mt-md">Restaurant Details</div>
          <q-input filled v-model="shopForm.name" label="Restaurant Name" lazy-rules :rules="[val => !!val || 'Name is required']" />
          <q-input 
  filled 
  v-model="shopForm.phone" 
  label="Restaurant Phone" 
  type="tel" 
  mask="#############" 
  hint="Enter 11 digit number or 13 digits with country code" 
  lazy-rules 
  :rules="[val => !!val || 'Phone is required']" 
/>
          <q-input filled v-model="shopForm.email" label="Restaurant Email" type="email" lazy-rules :rules="[val => !!val || 'Email is required']" />
          <q-input filled v-model="shopForm.address" label="Restaurant Address" type="textarea" lazy-rules :rules="[val => !!val || 'Address is required']" />

          <q-separator spaced />

          <div class="text-h6 q-mt-md">Create Super Admin Account</div>
          <q-input filled v-model="adminForm.username" label="Super Admin Username" lazy-rules :rules="[val => !!val || 'Username is required']" />
          <q-input filled v-model="adminForm.password" label="Super Admin Password" type="password" lazy-rules :rules="[val => !!val || 'Password is required']" />

          <div class="q-mt-lg">
            <q-btn label="Create Restaurant & Login" type="submit" color="primary" class="full-width" size="lg" />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script>
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { useRestaurantStore } from '../stores/restaurant';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

export default {
  name: 'ShopCreationPage',
  setup() {
    const $q = useQuasar();
    const restaurantStore = useRestaurantStore();
    const authStore = useAuthStore();
    const router = useRouter();

    const shopForm = ref({
      name: '',
      phone: '',
      email: '',
      address: '',
      logo: '', // We can add logo upload later if needed
      branches: [],
    });

    const adminForm = ref({
      username: '',
      password: '',
    });

    const handleShopCreation = async () => {
      try {
        // 1. Create the restaurant profile
        restaurantStore.setRestaurantInfo({ ...shopForm.value });

        // 2. Create the Super Admin user
        const superAdminData = {
          username: adminForm.value.username,
          password: adminForm.value.password,
          role: 'Super Admin',
        };
        authStore.createUser(superAdminData);

        // 3. Log the new Super Admin in
        await authStore.login(adminForm.value.username, adminForm.value.password);

        $q.notify({
          type: 'positive',
          message: 'Restaurant created successfully! Welcome.',
          icon: 'check',
        });

        // 4. Redirect to the dashboard
        router.push('/dashboard');

      } catch (error) {
        $q.notify({
          type: 'negative',
          message: error.message || 'An error occurred during setup.',
        });
      }
    };

    return {
      shopForm,
      adminForm,
      handleShopCreation,
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 600px;
}
</style>