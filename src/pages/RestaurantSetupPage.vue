<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Restaurant Setup</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit="saveRestaurantInfo" class="q-gutter-md">
          <q-input
            filled
            v-model="restaurantInfo.name"
            label="Restaurant Name"
            lazy-rules
            :rules="[val => (val && val.length > 0) || 'Please type restaurant name']"
          />

          <q-file
            filled
            v-model="restaurantInfo.logoFile"
            label="Restaurant Logo"
            accept=".jpg,.jpeg,.png"
            @update:model-value="handleLogoUpload"
          >
            <template v-slot:append>
              <q-icon name="attach_file" />
            </template>
          </q-file>
          <div v-if="restaurantInfo.logo" class="q-mt-sm">
            <q-img :src="restaurantInfo.logo" style="height: 100px; max-width: 100px" fit="contain" />
          </div>

          <q-input
            filled
            v-model="restaurantInfo.address"
            label="Address"
            type="textarea"
            lazy-rules
            :rules="[val => (val && val.length > 0) || 'Please type address']"
          />

          <q-input
            filled
            v-model="restaurantInfo.phone"
            label="Phone Number"
            type="tel"
            lazy-rules
            :rules="[val => (val && val.length > 0) || 'Please type phone number']"
          />

          <q-input
            filled
            v-model="newBranchName"
            label="Add New Branch"
            @keyup.enter="addBranch"
          >
            <template v-slot:append>
              <q-btn round dense flat icon="add" @click="addBranch" />
            </template>
          </q-input>

          <q-list bordered separator v-if="restaurantInfo.branches.length > 0">
            <q-item v-for="(branch, index) in restaurantInfo.branches" :key="index">
              <q-item-section>{{ branch }}</q-item-section>
              <q-item-section side>
                <q-btn flat round dense icon="delete" @click="removeBranch(index)" />
              </q-item-section>
            </q-item>
          </q-list>

          <div>
            <q-btn label="Save" type="submit" color="primary"/>
          </div>
        </q-form>
      </q-card-section>

      <q-separator spaced />

      <q-card-section>
        <div class="text-h6 text-center">Navigation</div>
        <div class="q-gutter-md q-mt-md flex flex-center">
          <q-btn label="All Items" color="info" @click="goToPage('/items')" />
          <q-btn label="Orders" color="info" @click="goToPage('/orders')" />
          <q-btn label="Invoice" color="info" @click="goToPage('/invoice')" />
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRestaurantStore } from '../stores/restaurant';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';

export default {
  name: 'RestaurantSetupPage',
  setup() {
    const restaurantStore = useRestaurantStore();
    const router = useRouter();
    const $q = useQuasar();

    const restaurantInfo = ref({
      name: '',
      logo: '', // Base64 encoded string of the logo
      logoFile: null, // File object for upload input
      address: '',
      phone: '',
      branches: [],
    });

    const newBranchName = ref('');

    onMounted(() => {
      // Load existing restaurant info from store
      if (restaurantStore.restaurant) {
        restaurantInfo.value = { ...restaurantStore.restaurant, logoFile: null }; // Reset logoFile input
      }
    });

    const handleLogoUpload = (file) => {
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          restaurantInfo.value.logo = e.target.result; // Store as base64
        };
        reader.readAsDataURL(file);
      } else {
        restaurantInfo.value.logo = '';
      }
    };

    const addBranch = () => {
      if (newBranchName.value.trim() && !restaurantInfo.value.branches.includes(newBranchName.value.trim())) {
        restaurantInfo.value.branches.push(newBranchName.value.trim());
        newBranchName.value = '';
      }
    };

    const removeBranch = (index) => {
      restaurantInfo.value.branches.splice(index, 1);
    };

    const saveRestaurantInfo = () => {
      restaurantStore.setRestaurantInfo(restaurantInfo.value);
      $q.notify({
        type: 'positive',
        message: 'Restaurant information saved successfully!',
      });
    };

    const goToPage = (path) => {
      router.push(path);
    };

    return {
      restaurantInfo,
      newBranchName,
      handleLogoUpload,
      addBranch,
      removeBranch,
      saveRestaurantInfo,
      goToPage,
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 700px;
  margin: 20px auto;
}
</style>