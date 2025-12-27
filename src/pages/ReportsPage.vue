<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Financial Reports & Accounting</div>
        <div class="text-subtitle2 text-center text-grey">Overview of sales, expenses, and profit</div>
      </q-card-section>

      <q-card-section>
        <div class="row q-col-gutter-md">
          <!-- Date Range Selector -->
          <div class="col-12">
            <q-card flat bordered class="q-pa-md">
              <div class="text-h6 q-mb-md">Report Period</div>
              <div class="row q-col-gutter-md">
                <div class="col-xs-12 col-sm-6">
                  <q-input filled v-model="dateRange.from" mask="date" :rules="['date']" label="From Date">
                    <template v-slot:append>
                      <q-icon name="event" class="cursor-pointer">
                        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                          <q-date v-model="dateRange.from" color="primary"></q-date>
                        </q-popup-proxy>
                      </q-icon>
                    </template>
                  </q-input>
                </div>
                <div class="col-xs-12 col-sm-6">
                  <q-input filled v-model="dateRange.to" mask="date" :rules="['date']" label="To Date">
                    <template v-slot:append>
                      <q-icon name="event" class="cursor-pointer">
                        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                          <q-date v-model="dateRange.to" color="primary"></q-date>
                        </q-popup-proxy>
                      </q-icon>
                    </template>
                  </q-input>
                </div>
              </div>
              <div class="q-mt-md text-right">
                <q-btn label="Generate Report" color="primary" @click="generateReport" />
              </div>
            </q-card>
          </div>

          <!-- Financial Summary -->
          <div class="col-xs-12 col-md-6 col-lg-3">
            <q-card class="bg-blue-grey-1 text-dark" flat bordered>
              <q-card-section>
                <div class="text-h6">Total Sales</div>
                <div class="text-h4 text-weight-bold">${{ totalSales.toFixed(2) }}</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-xs-12 col-md-6 col-lg-3">
            <q-card class="bg-blue-grey-1 text-dark" flat bordered>
              <q-card-section>
                <div class="text-h6">Total Expenses</div>
                <div class="text-h4 text-weight-bold">${{ totalExpenses.toFixed(2) }}</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-xs-12 col-md-6 col-lg-3">
            <q-card class="bg-blue-grey-1 text-dark" flat bordered>
              <q-card-section>
                <div class="text-h6">Total Waste Cost</div>
                <div class="text-h4 text-weight-bold">${{ totalWasteCost.toFixed(2) }}</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-xs-12 col-md-6 col-lg-3">
            <q-card :class="{'bg-positive': profit > 0, 'bg-negative': profit < 0, 'bg-blue-grey-1': profit === 0}" class="text-white" flat bordered>
              <q-card-section>
                <div class="text-h6">Net Profit</div>
                <div class="text-h4 text-weight-bold">${{ profit.toFixed(2) }}</div>
              </q-card-section>
            </q-card>
          </div>

          <!-- Log Expense Form -->
          <div class="col-xs-12 col-md-6">
            <q-card flat bordered class="q-pa-md">
              <div class="text-h6 q-mb-md">Log New Expense</div>
              <q-form @submit="logExpense" class="q-gutter-md">
                <q-input filled v-model="newExpense.description" label="Description" :rules="[val => (val && val.length > 0) || 'Required']" />
                <q-input filled v-model.number="newExpense.amount" label="Amount" type="number" min="0.01" step="0.01" :rules="[val => (val !== null && val > 0) || 'Required']" />
                <q-btn label="Add Expense" type="submit" color="primary" />
              </q-form>
            </q-card>
          </div>

          <!-- Log Waste Form -->
          <div class="col-xs-12 col-md-6">
            <q-card flat bordered class="q-pa-md">
              <div class="text-h6 q-mb-md">Log Product Waste</div>
              <q-form @submit="logWaste" class="q-gutter-md">
                <q-select
                  filled
                  v-model="newWaste.productId"
                  :options="availableProducts"
                  option-value="id"
                  option-label="name"
                  label="Product"
                  emit-value
                  map-options
                  :rules="[val => (val !== null) || 'Required']"
                />
                <q-input
                  filled
                  v-model.number="newWaste.quantityWasted"
                  :label="`Quantity Wasted (${selectedProductForWaste?.stockUnit || 'units'})`"
                  type="number"
                  min="0.01"
                  step="0.01"
                  :rules="[val => (val !== null && val > 0) || 'Required']"
                />
                <q-input filled v-model="newWaste.reason" label="Reason for Waste" :rules="[val => (val && val.length > 0) || 'Required']" />
                <q-btn label="Add Waste" type="submit" color="primary" />
              </q-form>
            </q-card>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useOrderStore } from '../stores/orders';
import { useAccountingStore } from '../stores/accounting';
import { useProductStore } from '../stores/products';
import { useStockStore } from '../stores/stock'; // For waste cost calculation

export default {
  name: 'ReportsPage',
  setup() {
    const $q = useQuasar();
    const orderStore = useOrderStore();
    const accountingStore = useAccountingStore();
    const productStore = useProductStore();
    const stockStore = useStockStore();

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0'); // Months start at 0!
    const dd = String(today.getDate()).padStart(2, '0');
    const todayFormatted = `${yyyy}/${mm}/${dd}`;

    const dateRange = ref({
      from: todayFormatted,
      to: todayFormatted,
    });

    const totalSales = ref(0);
    const totalExpenses = ref(0);
    const totalWasteCost = ref(0);
    const profit = computed(() => totalSales.value - totalExpenses.value - totalWasteCost.value);

    // Forms for logging expenses/waste
    const newExpense = ref({
      description: '',
      amount: null,
    });
    const newWaste = ref({
      productId: null,
      quantityWasted: null,
      reason: '',
    });

    const availableProducts = computed(() => productStore.products.map(p => ({
      label: p.name,
      value: p.id,
      stockUnit: p.stockUnit
    })));

    const selectedProductForWaste = computed(() => {
      if (newWaste.value.productId) {
        return availableProducts.value.find(p => p.value === newWaste.value.productId);
      }
      return null;
    });

    const generateReport = () => {
      try {
        const fromDate = new Date(dateRange.value.from.replace(/\//g, '-') + 'T00:00:00Z');
        const toDate = new Date(dateRange.value.to.replace(/\//g, '-') + 'T23:59:59Z');

        if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
          throw new Error('Invalid date format. Please use YYYY/MM/DD.');
        }
        if (fromDate.getTime() > toDate.getTime()) {
          throw new Error('From Date cannot be after To Date.');
        }

        totalSales.value = orderStore.getTotalSalesAmount(fromDate, toDate);

        totalExpenses.value = accountingStore.allExpenses.filter(exp => {
          const expDate = new Date(exp.date);
          return expDate >= fromDate && expDate <= toDate;
        }).reduce((sum, exp) => sum + exp.amount, 0);

        totalWasteCost.value = accountingStore.allProductWaste.filter(waste => {
          const wasteDate = new Date(waste.date);
          return wasteDate >= fromDate && wasteDate <= toDate;
        }).reduce((sum, waste) => {
          const product = productStore.getProductById(waste.productId);
          const stock = stockStore.getStockByProductId(waste.productId);
          if (product && stock) {
            // Calculate cost of waste: quantity wasted (bulk) * (selling price per base unit / conversion factor)
            // This is an approximation as we don't track purchase cost for now
            return sum + (waste.quantityWasted * (stock.currentSellingPrice / product.unitConversion));
          }
          return sum;
        }, 0);

        $q.notify({ type: 'positive', message: 'Report generated successfully!' });
      } catch (error) {
        $q.notify({ type: 'negative', message: error.message });
      }
    };

    const logExpense = () => {
      try {
        accountingStore.addExpense(newExpense.value);
        $q.notify({ type: 'positive', message: 'Expense logged successfully!' });
        newExpense.value = { description: '', amount: null };
        generateReport(); // Refresh report
      } catch (error) {
        $q.notify({ type: 'negative', message: error.message });
      }
    };

    const logWaste = () => {
      try {
        if (!newWaste.value.productId) {
          throw new Error('Please select a product for waste.');
        }
        accountingStore.addWasteRecord(newWaste.value);
        $q.notify({ type: 'positive', message: 'Waste logged successfully!' });
        newWaste.value = { productId: null, quantityWasted: null, reason: '' };
        generateReport(); // Refresh report
      } catch (error) {
        $q.notify({ type: 'negative', message: error.message });
      }
    };

    onMounted(() => {
      generateReport(); // Generate initial report for today
    });

    return {
      dateRange,
      totalSales,
      totalExpenses,
      totalWasteCost,
      profit,
      newExpense,
      newWaste,
      availableProducts,
      selectedProductForWaste,
      generateReport,
      logExpense,
      logWaste,
    };
  },
};
</script>

<style scoped>
.my-card {
  width: 100%;
  max-width: 1200px;
  margin: 20px auto;
}
</style>