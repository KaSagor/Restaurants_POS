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
                  <q-item-label caption>Customer: {{ order.customerInfo?.name }}</q-item-label>
                  <q-item-label caption>Total: ${{ order.finalAmount?.toFixed(2) }}</q-item-label>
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
                  <q-item-label caption>Customer: {{ order.customerInfo?.name }}</q-item-label>
                  <q-item-label caption>Total: ${{ order.finalAmount?.toFixed(2) }}</q-item-label>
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
      <q-card style="width: 700px; max-width: 80vw;" v-if="currentInvoice">
        <q-card-section>
          <div class="text-h6">Invoice for Order #{{ currentInvoice.id }}</div>
          <q-btn icon="close" flat round dense class="absolute-top-right" @click="showInvoiceDialog = false" />
        </q-card-section>

        <q-card-section v-if="currentInvoice.customerInfo">
          <div><strong>Customer Name:</strong> {{ currentInvoice.customerInfo.name }}</div>
          <div><strong>Phone:</strong> {{ currentInvoice.customerInfo.phone }}</div>
          <div v-if="currentInvoice.customerInfo.email"><strong>Email:</strong> {{ currentInvoice.customerInfo.email }}</div>
          <div v-if="currentInvoice.customerInfo.address"><strong>Address:</strong> {{ currentInvoice.customerInfo.address }}</div>
          <q-separator spaced />

          <div><strong>Order Date:</strong> {{ new Date(currentInvoice.orderDate).toLocaleString() }}</div>
          <div><strong>Status:</strong> {{ currentInvoice.status }}</div>
          <div v-if="currentInvoice.orderType"><strong>Order Type:</strong> {{ currentInvoice.orderType.type }}
            <span v-if="currentInvoice.orderType.tableNumber"> (Table: {{ currentInvoice.orderType.tableNumber }})</span>
            <span v-if="currentInvoice.orderType.details"> ({{ currentInvoice.orderType.details }})</span>
          </div>
          <div><strong>Payment Method:</strong> {{ currentInvoice.paymentMethod }}</div>
          <q-separator spaced />

          <div class="text-h6">Items</div>
          <q-list dense>
            <q-item v-for="item in currentInvoice.items" :key="item.productId + '-' + item.variantId">
              <q-item-section>
                {{ item.productName }} ({{ item.variantName }}) x{{ item.quantity }} @ ${{ item.priceAtSale?.toFixed(2) }}
              </q-item-section>
              <q-item-section side>
                ${{ item.totalPrice?.toFixed(2) }}
              </q-item-section>
            </q-item>
          </q-list>

          <q-separator spaced />

          <div class="text-right">
            <div><strong>Subtotal:</strong> ${{ currentInvoice.subtotal?.toFixed(2) }}</div>
            <div v-if="currentInvoice.discountAmount > 0"><strong>Discount:</strong> -${{ currentInvoice.discountAmount?.toFixed(2) }}</div>
            <div v-if="currentInvoice.vatApplied"><strong>VAT ({{ (currentInvoice.vatRate * 100)?.toFixed(0) }}%):</strong> ${{ currentInvoice.vatAmount?.toFixed(2) }}</div>
            <div class="text-h5 q-mt-sm"><strong>Total:</strong> ${{ currentInvoice.finalAmount?.toFixed(2) }}</div>
          </div>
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
    const searchTerm = ref('');

    const filterOrders = (orders) => {
      if (!searchTerm.value) {
        return orders;
      }
      const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
      return orders.filter(order =>
        order.customerInfo?.name.toLowerCase().includes(lowerCaseSearchTerm) ||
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

    const generateInvoiceContent = (order, type = 'text') => {
      if (!order) return ''; // Guard against null order

      let content = `Invoice for Order #${order.id}\n`;
      content += `----------------------------------------------------\n`;
      content += `Customer Name: ${order.customerInfo?.name || 'N/A'}\n`;
      content += `Phone: ${order.customerInfo?.phone || 'N/A'}\n`;
      if (order.customerInfo?.email) content += `Email: ${order.customerInfo.email}\n`;
      if (order.customerInfo?.address) content += `Address: ${order.customerInfo.address}\n`;
      content += `----------------------------------------------------\n`;
      content += `Order Date: ${new Date(order.orderDate).toLocaleString()}\n`;
      content += `Status: ${order.status}\n`;
      if (order.orderType) {
        content += `Order Type: ${order.orderType.type}`;
        if (order.orderType.tableNumber) content += ` (Table: ${order.orderType.tableNumber})`;
        if (order.orderType.details) content += ` (${order.orderType.details})`;
        content += `\n`;
      }
      content += `Payment Method: ${order.paymentMethod}\n`;
      content += `----------------------------------------------------\n`;
      content += `Items:\n`;

      order.items?.forEach(item => {
        content += `  ${item.productName} (${item.variantName}) x${item.quantity} @ $${item.priceAtSale?.toFixed(2) || '0.00'} = $${item.totalPrice?.toFixed(2) || '0.00'}\n`;
      });

      content += `----------------------------------------------------\n`;
      content += `Subtotal: $${order.subtotal?.toFixed(2) || '0.00'}\n`;
      if (order.discountAmount > 0) content += `Discount: -$${order.discountAmount?.toFixed(2) || '0.00'}\n`;
      if (order.vatApplied) content += `VAT (${(order.vatRate * 100)?.toFixed(0) || '0'}%): $${order.vatAmount?.toFixed(2) || '0.00'}\n`;
      content += `----------------------------------------------------\n`;
      content += `Total: $${order.finalAmount?.toFixed(2) || '0.00'}\n`;
      content += `----------------------------------------------------\n`;

      if (type === 'html') {
        return `<pre>${content}</pre>`; // Keep pre-formatted for HTML output
      }
      return content;
    };


    const downloadInvoice = (order) => {
      const invoiceText = generateInvoiceContent(order, 'text');
      if (!invoiceText) return; // Prevent download of empty content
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
      const printContent = generateInvoiceContent(order, 'html');
      if (!printContent) return; // Prevent printing empty content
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
      searchTerm,
      filteredUpcomingOrders,
      filteredPreviousOrders,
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