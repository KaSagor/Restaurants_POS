// src/stores/orders.js
import { defineStore } from 'pinia';
import { useCustomerStore } from './customers'; // Added
import { useProductStore } from './products';   // Added
import { useStockStore } from './stock';       // Added

export const useOrderStore = defineStore('orders', {
  state: () => ({
    orders: [], // Stores all orders
    // Example order structure:
    // {
    //   id: 1,
    //   orderDate: '2025-12-23T10:00:00Z',
    //   customerId: 101,
    //   customerInfo: { name: 'John Doe', phone: '123-456-7890' }, // Snapshot at time of order
    //   orderType: { type: 'Dine-In', tableNumber: 5 }, // or { type: 'Parcel', details: 'Manual' }, { type: 'Delivery', service: 'Foodpanda' }
    //   paymentMethod: 'Cash', // 'Card', 'Online'
    //   status: 'Upcoming', // 'Completed', 'Cancelled'
    //   items: [
    //     {
    //       productId: 1,
    //       variantId: 101,
    //       productName: 'Beef Kacchi',
    //       variantName: 'Half',
    //       sellingUnit: 'Plate',
    //       stockConsumedFactor: 0.5,
    //       unitConversion: 10,
    //       priceAtSale: 150, // Price per selling unit
    //       quantity: 1, // Quantity of selling units
    //       totalPrice: 150,
    //     }
    //   ],
    //   subtotal: 300,
    //   discounts: [ { type: 'percent', value: 10, scope: 'cart' }, { type: 'fixed', value: 20, scope: 'item', itemId: 123 } ],
    //   discountAmount: 30,
    //   vatApplied: true,
    //   vatRate: 0.15,
    //   vatAmount: 40.5,
    //   finalAmount: 310.5,
    // }
  }),
  actions: {
    addOrder(rawOrderData) {
      const customerStore = useCustomerStore();
      const productStore = useProductStore();
      const stockStore = useStockStore();

      let subtotal = 0;
      const processedItems = rawOrderData.items.map(item => {
        const product = productStore.getProductById(item.productId);
        const stock = stockStore.getStockByProductId(item.productId);
        const variant = product?.variants.find(v => v.id === item.variantId);

        if (!product || !stock || !variant) {
          throw new Error(`Product, stock, or variant not found for item ID: ${item.productId}`);
        }

        const pricePerSellingUnit = stock.currentSellingPrice;
        const itemTotalPrice = pricePerSellingUnit * item.quantity;
        subtotal += itemTotalPrice;

        return {
          productId: item.productId,
          variantId: item.variantId,
          productName: product.name,
          variantName: variant.name,
          sellingUnit: product.sellingUnit,
          stockConsumedFactor: variant.stockConsumedFactor,
          unitConversion: product.unitConversion,
          priceAtSale: pricePerSellingUnit,
          quantity: item.quantity,
          totalPrice: itemTotalPrice,
        };
      });

      let discountAmount = 0;
      rawOrderData.discounts.forEach(d => {
        if (d.scope === 'cart') {
          if (d.type === 'percent') {
            discountAmount += subtotal * (d.value / 100);
          } else if (d.type === 'fixed') {
            discountAmount += d.value;
          }
        }
        // Item-level discounts will be more complex and applied in the cart calculation UI
      });

      const totalAfterDiscount = subtotal - discountAmount;
      const vatAmount = rawOrderData.vatApplied ? (totalAfterDiscount * rawOrderData.vatRate) : 0;
      const finalAmount = totalAfterDiscount + vatAmount;

      const newOrder = {
        id: Date.now(),
        orderDate: new Date().toISOString(),
        customerId: rawOrderData.customerId,
        customerInfo: rawOrderData.customerInfo, // Snapshot customer info
        orderType: rawOrderData.orderType,
        paymentMethod: rawOrderData.paymentMethod,
        status: 'Upcoming', // Default status
        items: processedItems,
        subtotal: subtotal,
        discounts: rawOrderData.discounts,
        discountAmount: discountAmount,
        vatApplied: rawOrderData.vatApplied,
        vatRate: rawOrderData.vatRate,
        vatAmount: vatAmount,
        finalAmount: finalAmount,
      };

      this.orders.push(newOrder);

      // Update customer stats
      customerStore.updateCustomerStats(rawOrderData.customerId, newOrder.orderDate);

      // Deduct stock (this will be further refined in Sales Mgmt core logic)
      processedItems.forEach(item => {
        const quantityToDeductInSellingUnits = item.quantity * item.stockConsumedFactor;
        const quantityToDeductInBulkUnits = quantityToDeductInSellingUnits / item.unitConversion;
        stockStore.deductStock(item.productId, quantityToDeductInBulkUnits);
      });

      return newOrder;
      // localStoragePlugin will handle persistence
    },

    updateOrderStatus(orderId, newStatus) {
      const order = this.orders.find(o => o.id === orderId);
      if (order) {
        order.status = newStatus;
      }
      // localStoragePlugin will handle persistence
    },

    getOrderById(id) {
      return this.orders.find(order => order.id === id);
    },
  },
  getters: {
    getAllOrders: (state) => state.orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)),
    getUpcomingOrders: (state) => state.orders.filter(order => order.status === 'Upcoming').sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)),
    getPreviousOrders: (state) => state.orders.filter(order => order.status !== 'Upcoming').sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)),

    // Getters for accounting reports
    getTotalSalesAmount: (state) => (startDate, endDate) => {
      return state.orders.filter(order => {
        const orderTime = new Date(order.orderDate).getTime();
        return order.status !== 'Cancelled' && orderTime >= startDate.getTime() && orderTime <= endDate.getTime();
      }).reduce((total, order) => total + order.finalAmount, 0);
    },
    // More getters for total orders, average order value, etc., can be added later
  },
  persist: true,
});
