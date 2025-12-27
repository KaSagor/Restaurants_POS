<template>
  <q-page class="q-pa-md">
    <q-card class="my-card">
      <q-card-section>
        <div class="text-h6 text-center">Invoices</div>
      </q-card-section>

      <q-card-section>
        <q-input
          filled
          v-model="searchTerm"
          label="Search Orders (Customer Name, Order ID, Status)"
          class="q-mb-md"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>

        <q-tabs
          v-model="tab"
          dense
          class="text-teal"
          align="justify"
          narrow-indicator
          :breakpoint="0"
        >
          <q-tab name="upcoming" label="Upcoming Orders" />
          <q-tab name="previous" label="Previous Orders" />
        </q-tabs>

        <q-separator />

        <q-tab-panels v-model="tab" animated>
          <q-tab-panel name="upcoming">
            <div class="text-h6">Upcoming Orders</div>
            <q-list bordered separator class="q-mt-md">
              <q-item v-for="order in filteredUpcomingOrders" :key="order.id">
                <q-item-section>
                  <q-item-label>Order #{{ order.id }}</q-item-label>
                  <q-item-label caption>Customer: {{ order.customerInfo.name }}</q-item-label>
                  <q-item-label caption>Total: ${{ order.total.toFixed(2) }}</q-item-label>
                  <q-item-label caption>Date: {{ new Date(order.orderDate).toLocaleString() }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn-group flat>
                    <q-btn icon="visibility" round dense @click="viewInvoice(order)" />
                    <q-btn icon="download" round dense @click="downloadInvoice(order)" />
                    <q-btn icon="print" round dense @click="printInvoice(order)" />
                    <q-btn icon="done_all" round dense color="positive" @click="markAsComplete(order.id)">
                      <q-tooltip>Mark as Completed</q-tooltip>
                    </q-btn>
                  </q-btn-group>
                </q-item-section>
              </q-item>
              <q-item v-if="filteredUpcomingOrders.length === 0">
                <q-item-section class="text-center text-grey">No upcoming orders matching your search.</q-item-section>
              </q-item>
            </q-list>
          </q-tab-panel>

          <q-tab-panel name="previous">
            <div class="text-h6">Previous Orders</div>
            <q-list bordered separator class="q-mt-md">
              <q-item v-for="order in filteredPreviousOrders" :key="order.id">
                <q-item-section>
                  <q-item-label>Order #{{ order.id }}</q-item-label>
                  <q-item-label caption>Customer: {{ order.customerInfo.name }}</q-item-label>
                  <q-item-label caption>Total: ${{ order.finalAmount.toFixed(2) }}</q-item-label>
                  <q-item-label caption>Date: {{ new Date(order.orderDate).toLocaleString() }}</q-item-label>
                  <q-item-label caption>Status: {{ order.status }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn-group flat>
                    <q-btn icon="visibility" round dense @click="viewInvoice(order)" />
                    <q-btn icon="download" round dense @click="downloadInvoice(order)" />
                    <q-btn icon="print" round dense @click="printInvoice(order)" />
                  </q-btn-group>
                </q-item-section>
              </q-item>
              <q-item v-if="filteredPreviousOrders.length === 0">
                <q-item-section class="text-center text-grey">No previous orders matching your search.</q-item-section>
              </q-item>
            </q-list>
          </q-tab-panel>
        </q-tab-panels>
      </q-card-section>
    </q-card>

    <!-- Invoice View Dialog -->
    <q-dialog v-model="showInvoiceDialog" persistent>
      <q-card class="my-card">
        <q-card-section>
          <div class="text-h6">Invoice for Order #{{ currentInvoice.id }}</div>
          <q-btn icon="close" flat round dense class="absolute-top-right" @click="showInvoiceDialog = false" />
        </q-card-section>

        <q-card-section>
          <div><strong>Customer Name:</strong> {{ currentInvoice.customerInfo.name }}</div>
          <div><strong>Phone:</strong> {{ currentInvoice.customerInfo.phone }}</div>
          <div><strong>Table:</strong> {{ currentInvoice.customerInfo.table }}</div>
          <div><strong>Seat:</strong> {{ currentInvoice.customerInfo.seat }}</div>
          <div><strong>Order Date:</strong> {{ new Date(currentInvoice.orderDate).toLocaleString() }}</div>
          <div><strong>Status:</strong> {{ currentInvoice.status }}</div>

          <q-separator spaced />

          <div class="text-h6">Items</div>
          <q-list dense>
            <q-item v-for="item in currentInvoice.items" :key="item.itemId">
              <q-item-section>
                {{ item.name }} (x{{ item.quantity }})
              </q-item-section>
              <q-item-section side>
                ${{ (item.price * item.quantity).toFixed(2) }}
              </q-item-section>
            </q-item>
          </q-list>

          <q-separator spaced />

          <div class="text-h5 text-right q-mt-md">Total: ${{ currentInvoice.total.toFixed(2) }}</div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { ref, computed } from 'vue';
import { useOrderStore } from '../stores/orders';
import { useQuasar } from 'quasar';

export default {
  name: 'InvoicePage',
  setup() {
    const orderStore = useOrderStore();
    const $q = useQuasar();

    const tab = ref('upcoming');
    const showInvoiceDialog = ref(false);
    const currentInvoice = ref(null);
    const searchTerm = ref(''); // New reactive property for search term

    const filterOrders = (orders) => {
      if (!searchTerm.value) {
        return orders;
      }
      const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
      return orders.filter(order =>
        order.customerInfo.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        order.id.toString().includes(lowerCaseSearchTerm) ||
        order.status.toLowerCase().includes(lowerCaseSearchTerm)
      );
    };

    const filteredUpcomingOrders = computed(() => {
      return filterOrders(orderStore.getUpcomingOrders);
    });

    const filteredPreviousOrders = computed(() => {
      return filterOrders(orderStore.getPreviousOrders);
    });

    const viewInvoice = (order) => {
      currentInvoice.value = order;
      showInvoiceDialog.value = true;
    };

    const downloadInvoice = (order) => {
      const invoiceText = `
        Invoice for Order #${order.id}
        ----------------------------------
        Customer Name: ${order.customerInfo.name}
        Phone: ${order.customerInfo.phone}
        Table: ${order.customerInfo.table}
        Seat: ${order.customerInfo.seat}
        Order Date: ${new Date(order.orderDate).toLocaleString()}
        Status: ${order.status}
        ----------------------------------
        Items:
        ${order.items.map(item => `${item.name} (x${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`).join('\n')}
        ----------------------------------
        Total: $${order.total.toFixed(2)}
      `;
      const blob = new Blob([invoiceText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice_${order.id}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      $q.notify({ type: 'info', message: `Downloading invoice for Order #${order.id}` });
    };

    const printInvoice = (order) => {
      const printContent = `
        <html>
        <head>
          <title>Invoice for Order #${order.id}</title>
          <style>
            body { font-family: sans-serif; margin: 20px; }
            h4 { text-align: center; margin-bottom: 20px; }
            div { margin-bottom: 5px; }
            strong { display: inline-block; width: 100px; }
            hr { margin: 15px 0; border: 0; border-top: 1px solid #eee; }
            ul { list-style: none; padding: 0; }
            li { display: flex; justify-content: space-between; margin-bottom: 5px; }
            .total { text-align: right; font-size: 1.2em; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <h4>Invoice for Order #${order.id}</h4>
          <div><strong>Customer Name:</strong> ${order.customerInfo.name}</div>
          <div><strong>Phone:</strong> ${order.customerInfo.phone}</div>
          <div><strong>Table:</strong> ${order.customerInfo.table}</div>
          <div><strong>Seat:</strong> ${order.customerInfo.seat}</div>
          <div><strong>Order Date:</strong> ${new Date(order.orderDate).toLocaleString()}</div>
          <div><strong>Status:</strong> ${order.status}</div>
          <hr>
          <h4>Items</h4>
          <ul>
            ${order.items.map(item => `<li><span>${item.name} (x${item.quantity})</span><span>$${(item.price * item.quantity).toFixed(2)}</span></li>`).join('')}
          </ul>
          <hr>
          <div class="total">Total: $${order.total.toFixed(2)}</div>
        </body>
        </html>
      `;
      const printWindow = window.open('', '', 'height=600,width=800');
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
      $q.notify({ type: 'info', message: `Printing invoice for Order #${order.id}` });
    };

    const markAsComplete = (orderId) => {
      orderStore.updateOrderStatus(orderId, 'Completed');
      $q.notify({
        type: 'positive',
        message: `Order #${orderId} marked as completed!`,
      });
    };


    return {
      orderStore,
      tab,
      showInvoiceDialog,
      currentInvoice,
      searchTerm, // Expose searchTerm
      filteredUpcomingOrders, // Expose filteredUpcomingOrders
      filteredPreviousOrders, // Expose filteredPreviousOrders
      viewInvoice,
      downloadInvoice,
      printInvoice,
      markAsComplete,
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