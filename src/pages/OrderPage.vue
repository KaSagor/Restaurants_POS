<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Create New Order</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit="submitOrder" class="q-gutter-md">
          <!-- Customer Selection -->
          <div class="text-h6">Customer Details</div>
          <div class="row q-col-gutter-md items-center">
            <q-input
              filled
              v-model="customerPhoneInput"
              label="Customer Phone Number"
              type="tel"
              mask="#############"
              hint="Enter 11 or 13 digit phone number"
              class="col"
              :rules="[val => (val && val.length > 0) || 'Please type customer phone']"
            >
              <template v-slot:append>
                <q-btn round dense flat icon="search" @click="searchCustomer" />
              </template>
            </q-input>
            <q-btn label="New Customer" color="secondary" flat @click="showAddCustomerDialog = true" class="q-ml-md" />
          </div>

          <div v-if="selectedCustomer" class="q-mt-sm">
            <q-badge color="primary">Selected Customer: {{ selectedCustomer.name }} ({{ selectedCustomer.phone }})</q-badge>
            <q-btn flat round dense icon="cancel" color="negative" @click="clearCustomer" class="q-ml-sm" />
          </div>
          <div v-else class="text-negative">No customer selected.</div>

          <q-separator spaced />

          <!-- Item Selection -->
          <div class="text-h6">Select Items</div>
          <q-select
            filled
            v-model="selectedProduct"
            :options="availableProducts"
            option-value="id"
            option-label="name"
            label="Select Product"
            @update:model-value="openVariantSelection"
            class="q-mb-md"
            clearable
          />

          <!-- Cart Display -->
          <q-list bordered separator class="q-mt-md">
            <q-item-label header>Order Cart</q-item-label>
            <q-item v-for="(item, index) in cartItems" :key="item.productId + '-' + item.variantId">
              <q-item-section>
                <q-item-label>{{ item.productName }} - {{ item.variantName }}</q-item-label>
                <q-item-label caption>{{ item.quantity }} x ${{ item.priceAtSale.toFixed(2) }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn-group flat>
                  <q-btn icon="remove" @click="updateCartItemQuantity(index, item.quantity - 1)" />
                  <q-input
                    dense
                    v-model.number="item.quantity"
                    type="number"
                    min="1"
                    style="width: 50px;"
                    @update:model-value="updateCartItemQuantity(index, $event)"
                  />
                  <q-btn icon="add" @click="updateCartItemQuantity(index, item.quantity + 1)" />
                </q-btn-group>
                <q-btn icon="delete" flat round color="negative" @click="removeCartItem(index)" />
              </q-item-section>
            </q-item>
            <q-item v-if="cartItems.length === 0">
              <q-item-section class="text-center text-grey">Cart is empty.</q-item-section>
            </q-item>
          </q-list>

          <q-separator spaced />

          <!-- Checkout Details -->
          <div class="text-h6">Checkout Details</div>

          <q-select
            filled
            v-model="orderType.type"
            :options="['Dine-In', 'Parcel', 'Delivery']"
            label="Order Type"
            class="q-mb-md"
          />

          <div :key="orderType.type">
            <q-input
              v-if="orderType.type === 'Dine-In'"
              filled
              v-model.number="orderType.tableNumber"
              label="Table Number"
              type="number"
              min="1"
              :rules="[val => (val !== null && val >= 1) || 'Please enter a valid table number']"
            />

            <div v-if="orderType.type === 'Parcel' || orderType.type === 'Delivery'" class="q-gutter-md">
              <q-select
                filled
                v-model="orderType.details"
                :options="orderType.type === 'Parcel' ? ['Manual Pickup'] : ['Foodpanda', 'Foodie', 'Uber Eats', 'Other']"
                :label="orderType.type === 'Parcel' ? 'Parcel Details' : 'Delivery Service'"
              />
            </div>
          </div>

          <q-select
            filled
            v-model="paymentMethod"
            :options="['Cash', 'Card', 'Online']"
            label="Payment Method"
            class="q-mb-md"
          />

          <div class="row q-col-gutter-md">
            <q-input
              filled
              v-model.number="discount.value"
              label="Discount Amount"
              type="number"
              min="0"
              step="0.01"
              class="col"
            >
              <template v-slot:append>
                <q-select
                  dense
                  v-model="discount.type"
                  :options="['fixed', 'percent']"
                  borderless
                  emit-value
                  map-options
                  options-dense
                  style="min-width: 80px;"
                />
              </template>
            </q-input>
            <q-checkbox v-model="vatApplied" label="Apply VAT (15%)" class="col-auto q-ml-md" />
          </div>

          <q-separator spaced />

          <!-- Order Summary -->
          <div class="text-h6 text-right">Subtotal: ${{ subtotal.toFixed(2) }}</div>
          <div class="text-h6 text-right">Discount: -${{ totalDiscountAmount.toFixed(2) }}</div>
          <div class="text-h6 text-right" v-if="vatApplied">VAT (15%): ${{ vatAmount.toFixed(2) }}</div>
          <div class="text-h5 text-right q-mt-md">Final Amount: ${{ finalAmount.toFixed(2) }}</div>

          <div>
            <q-btn label="Submit Order" type="submit" color="primary" class="full-width q-mt-md" :disable="cartItems.length === 0 || !selectedCustomer" />
          </div>
        </q-form>
      </q-card-section>
    </q-card>

    <!-- Variant Selection Dialog -->
    <q-dialog v-model="showVariantSelectionDialog" persistent>
      <q-card class="my-card">
        <q-card-section>
          <div class="text-h6 text-center">Select Variant for {{ productToSelect?.name }}</div>
        </q-card-section>

        <q-card-section class="q-gutter-md">
          <q-select
            filled
            v-model="selectedVariantForProduct"
            :options="productToSelect?.variants"
            option-value="id"
            option-label="name"
            label="Variant"
            :rules="[val => val !== null || 'Please select a variant']"
          />
          <q-input
            filled
            v-model.number="quantityToAdd"
            label="Quantity"
            type="number"
            min="1"
            lazy-rules
            :rules="[val => (val !== null && val >= 1) || 'Quantity must be at least 1']"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="negative" @click="cancelVariantSelection" />
          <q-btn flat label="Add to Cart" color="primary" @click="addToCart" :disable="!selectedVariantForProduct || quantityToAdd < 1" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Add New Customer Dialog -->
    <q-dialog v-model="showAddCustomerDialog" persistent>
      <q-card class="my-card">
        <q-card-section>
          <div class="text-h6 text-center">Add New Customer</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit="addNewCustomer" class="q-gutter-md">
            <q-input filled v-model="newCustomerForm.name" label="Name" lazy-rules :rules="[val => (val && val.length > 0) || 'Name is required']" />
            <q-input filled v-model="newCustomerForm.phone" label="Phone" type="tel" mask="#############" hint="Enter 11 or 13 digit phone number" lazy-rules :rules="[val => (val && val.length > 0) || 'Phone is required']" />
            <q-input filled v-model="newCustomerForm.address" label="Address" />
            <q-input filled v-model="newCustomerForm.email" label="Email" type="email" />
            <div>
              <q-btn label="Add Customer" type="submit" color="primary"/>
              <q-btn label="Cancel" color="secondary" flat class="q-ml-sm" @click="showAddCustomerDialog = false" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { ref, computed, watch } from 'vue';
import { useProductStore } from '../stores/products';
import { useStockStore } from '../stores/stock';
import { useCustomerStore } from '../stores/customers';
import { useOrderStore } from '../stores/orders';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';

export default {
  name: 'OrderPage',
  setup() {
    const productStore = useProductStore();
    const stockStore = useStockStore(); // Corrected useStockStore()
    const customerStore = useCustomerStore();
    const orderStore = useOrderStore();
    const router = useRouter();
    const $q = useQuasar();

    // --- Customer Management ---
    const customerPhoneInput = ref('');
    const selectedCustomer = ref(null);
    const showAddCustomerDialog = ref(false);
    const newCustomerForm = ref({
      name: '',
      phone: '',
      address: '',
      email: '',
    });

    const searchCustomer = () => {
      selectedCustomer.value = customerStore.getCustomerByPhone(customerPhoneInput.value);
      if (!selectedCustomer.value) {
        $q.notify({ type: 'info', message: 'Customer not found. Add new customer?' });
        showAddCustomerDialog.value = true;
      }
    };

    const addNewCustomer = () => {
      try {
        const customer = customerStore.addCustomer(newCustomerForm.value);
        selectedCustomer.value = customer;
        customerPhoneInput.value = customer.phone; // Pre-fill phone
        $q.notify({ type: 'positive', message: 'Customer added!' });
        showAddCustomerDialog.value = false;
        newCustomerForm.value = { name: '', phone: '', address: '', email: '' }; // Reset form
      } catch (error) {
        $q.notify({ type: 'negative', message: error.message });
      }
    };

    const clearCustomer = () => {
      selectedCustomer.value = null;
      customerPhoneInput.value = '';
    };

    // --- Product & Cart Management ---
    const availableProducts = computed(() => productStore.products);
    const selectedProduct = ref(null);
    const productToSelect = ref(null);
    const showVariantSelectionDialog = ref(false);
    const selectedVariantForProduct = ref(null);
    const quantityToAdd = ref(1);

    const cartItems = ref([]); // Stores processed items with priceAtSale, quantity etc.
    // Example cart item:
    // {
    //   productId: 1,
    //   variantId: 101,
    //   productName: 'Beef Kacchi',
    //   variantName: 'Half',
    //   sellingUnit: 'Plate',
    //   stockConsumedFactor: 0.5,
    //   unitConversion: 10,
    //   priceAtSale: 150, // Price per selling unit
    //   quantity: 1, // Quantity of selling units
    // }


    const openVariantSelection = (product) => {
      if (product) {
        productToSelect.value = product;
        selectedVariantForProduct.value = null;
        quantityToAdd.value = 1;
        showVariantSelectionDialog.value = true;
      }
    };

    const cancelVariantSelection = () => {
      showVariantSelectionDialog.value = false;
      selectedProduct.value = null; // Clear selected product in main select
    };

    const addToCart = () => {
      if (!productToSelect.value || !selectedVariantForProduct.value || quantityToAdd.value < 1) {
        $q.notify({ type: 'negative', message: 'Please select product, variant and quantity.' });
        return;
      }

      const product = productToSelect.value;
      const variant = selectedVariantForProduct.value;
      const stock = stockStore.getStockByProductId(product.id);

      if (!stock || stock.quantityInStock <= 0) {
        $q.notify({ type: 'negative', message: `${product.name} is out of stock!` });
        return;
      }

      // Check if item already in cart
      const existingItemIndex = cartItems.value.findIndex(
        item => item.productId === product.id && item.variantId === variant.id
      );

      if (existingItemIndex > -1) {
        cartItems.value[existingItemIndex].quantity += quantityToAdd.value;
      } else {
        cartItems.value.push({
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          variantName: variant.name,
          sellingUnit: product.sellingUnit,
          stockConsumedFactor: variant.stockConsumedFactor,
          unitConversion: product.unitConversion,
          priceAtSale: stock.currentSellingPrice,
          quantity: quantityToAdd.value,
        });
      }

      $q.notify({ type: 'positive', message: `${quantityToAdd.value} x ${variant.name} ${product.name} added to cart!` });
      showVariantSelectionDialog.value = false;
      selectedProduct.value = null; // Clear main product select
    };

    const updateCartItemQuantity = (index, newQuantity) => {
      if (newQuantity <= 0) {
        removeCartItem(index);
      } else {
        cartItems.value[index].quantity = newQuantity;
      }
    };

    const removeCartItem = (index) => {
      cartItems.value.splice(index, 1);
      $q.notify({ type: 'info', message: 'Item removed from cart.' });
    };

    // --- Checkout Details ---
    const orderType = ref({
      type: 'Dine-In',
      tableNumber: null,
      details: null, // for Parcel/Delivery
    });
    const paymentMethod = ref('Cash');
    const discount = ref({
      type: 'fixed', // 'fixed' or 'percent'
      value: 0,
    });
    const vatApplied = ref(true);
    const VAT_RATE = 0.15; // 15% VAT

    const subtotal = computed(() => {
      return cartItems.value.reduce((total, item) => total + (item.priceAtSale * item.quantity), 0);
    });

    const totalDiscountAmount = computed(() => {
      let amount = 0;
      if (discount.value.value > 0) {
        if (discount.value.type === 'fixed') {
          amount = discount.value.value;
        } else if (discount.value.type === 'percent') {
          amount = subtotal.value * (discount.value.value / 100);
        }
      }
      return amount;
    });

    const totalAfterDiscount = computed(() => subtotal.value - totalDiscountAmount.value);

    const vatAmount = computed(() => {
      return vatApplied.value ? (totalAfterDiscount.value * VAT_RATE) : 0;
    });

    const finalAmount = computed(() => totalAfterDiscount.value + vatAmount.value);

    // --- Submit Order ---
    const submitOrder = async () => {
      if (!selectedCustomer.value) {
        $q.notify({ type: 'negative', message: 'Please select or add a customer.' });
        return;
      }
      if (cartItems.value.length === 0) {
        $q.notify({ type: 'negative', message: 'Cart is empty. Please add items.' });
        return;
      }

      const orderData = {
        customerId: selectedCustomer.value.id,
        customerInfo: { ...selectedCustomer.value }, // Snapshot
        items: cartItems.value.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          productName: item.productName,
          variantName: item.variantName,
          sellingUnit: item.sellingUnit,
          stockConsumedFactor: item.stockConsumedFactor,
          unitConversion: item.unitConversion,
          priceAtSale: item.priceAtSale,
          quantity: item.quantity,
          totalPrice: item.priceAtSale * item.quantity,
        })),
        orderType: { ...orderType.value },
        paymentMethod: paymentMethod.value,
        discounts: discount.value.value > 0 ? [{ ...discount.value, scope: 'cart' }] : [], // For now, only cart level
        vatApplied: vatApplied.value,
        vatRate: VAT_RATE,
        subtotal: subtotal.value,
        discountAmount: totalDiscountAmount.value,
        vatAmount: vatAmount.value,
        finalAmount: finalAmount.value,
      };

      try {
        await orderStore.addOrder(orderData);
        $q.notify({ type: 'positive', message: 'Order submitted successfully!' });
        router.push('/invoice'); // Redirect to Invoice Page
        // Reset form after successful submission
        initializeOrderForm();
      } catch (error) {
        $q.notify({ type: 'negative', message: error.message || 'Error submitting order.' });
      }
    };

    const initializeOrderForm = () => {
      customerPhoneInput.value = '';
      selectedCustomer.value = null;
      cartItems.value = [];
      orderType.value = { type: 'Dine-In', tableNumber: null, details: null };
      paymentMethod.value = 'Cash';
      discount.value = { type: 'fixed', value: 0 };
      vatApplied.value = true;
      selectedProduct.value = null;
      productToSelect.value = null;
      selectedVariantForProduct.value = null;
      quantityToAdd.value = 1;
    };

    initializeOrderForm(); // Call directly


    // --- Watchers for Order Type ---
    watch(() => orderType.value.type, (newType) => {
      if (newType === 'Dine-In') {
        orderType.value.details = null;
      } else {
        orderType.value.tableNumber = null;
      }
    });

    return {
      customerPhoneInput,
      selectedCustomer,
      showAddCustomerDialog,
      newCustomerForm,
      searchCustomer,
      addNewCustomer,
      clearCustomer,

      availableProducts,
      selectedProduct,
      productToSelect,
      showVariantSelectionDialog,
      selectedVariantForProduct,
      quantityToAdd,
      cartItems,
      openVariantSelection,
      cancelVariantSelection,
      addToCart,
      updateCartItemQuantity,
      removeCartItem,

      orderType,
      paymentMethod,
      discount,
      vatApplied,
      subtotal,
      totalDiscountAmount,
      vatAmount,
      finalAmount,

      submitOrder,
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 1000px;
  margin: 20px auto;
}
</style>