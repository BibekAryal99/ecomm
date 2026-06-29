import { storageManager } from '../storage/index.js';
import { ORDER_STATUSES } from '../utils/constants.js';

export class OrderService {
  #stateManager;
  #storageManager;

  constructor(stateManager, storage = storageManager) {
    this.#stateManager = stateManager;
    this.#storageManager = storage;
    this.#loadFromStorage();
  }

  #loadFromStorage() {
    const saved = this.#storageManager.getOrders();
    if (saved.length > 0) {
      this.#stateManager.setState({ orders: saved });
    }
  }

  #persist() {
    const orders = this.#stateManager.getState('orders');
    this.#storageManager.setOrders(orders);
  }

  #generateOrderNumber() {
    const prefix = 'EE';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  createOrder(orderData) {
    const cart = this.#stateManager.getState('cart');
    if (!cart || cart.length === 0) {
      return { success: false, error: 'Cart is empty' };
    }

    const orderNumber = this.#generateOrderNumber();
    const now = new Date().toISOString();

    const order = {
      id: `order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      orderNumber,
      items: [...cart],
      subtotal: orderData.subtotal || 0,
      tax: orderData.tax || 0,
      shipping: orderData.shipping || 0,
      discount: orderData.discount || 0,
      total: orderData.total || 0,
      status: 'pending',
      paymentMethod: orderData.paymentMethod || '',
      paymentStatus: 'pending',
      shippingAddress: orderData.shippingAddress || {},
      billingAddress: orderData.billingAddress || {},
      couponCode: orderData.couponCode || null,
      notes: orderData.notes || '',
      email: orderData.email || '',
      phone: orderData.phone || '',
      createdAt: now,
      updatedAt: now,
      timeline: [
        { status: 'pending', timestamp: now, label: 'Order Placed' },
      ],
    };

    const orders = [...this.#stateManager.getState('orders'), order];
    this.#stateManager.setState({ orders });

    this.#stateManager.setState({ cart: [] });
    this.#storageManager.setCart([]);
    this.#persist();

    return { success: true, order };
  }

  getOrders() {
    return this.#stateManager.getState('orders');
  }

  getOrder(orderId) {
    const orders = this.#stateManager.getState('orders');
    return orders.find(o => o.id === orderId) || null;
  }

  getOrderByNumber(orderNumber) {
    const orders = this.#stateManager.getState('orders');
    return orders.find(o => o.orderNumber === orderNumber) || null;
  }

  cancelOrder(orderId) {
    const orders = this.#stateManager.getState('orders');
    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) return { success: false, error: 'Order not found' };
    if (orders[index].status === 'shipped' || orders[index].status === 'delivered') {
      return { success: false, error: 'Cannot cancel order that has already shipped' };
    }

    const updated = [...orders];
    updated[index] = {
      ...updated[index],
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
      timeline: [
        ...updated[index].timeline,
        { status: 'cancelled', timestamp: new Date().toISOString(), label: 'Order Cancelled' },
      ],
    };

    this.#stateManager.setState({ orders: updated });
    this.#persist();
    return { success: true, order: updated[index] };
  }

  reorder(orderId) {
    const order = this.getOrder(orderId);
    if (!order) return { success: false, error: 'Order not found' };

    const cart = order.items.map(item => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: item.quantity,
      addedAt: new Date().toISOString(),
    }));

    const currentCart = this.#stateManager.getState('cart');
    const mergedCart = [...currentCart];

    for (const newItem of cart) {
      const existing = mergedCart.findIndex(i => i.productId === newItem.productId);
      if (existing >= 0) {
        mergedCart[existing].quantity += newItem.quantity;
      } else {
        mergedCart.push(newItem);
      }
    }

    this.#stateManager.setState({ cart: mergedCart });
    this.#storageManager.setCart(mergedCart);
    return { success: true, items: cart.length };
  }

  getOrderStatus(orderId) {
    const order = this.getOrder(orderId);
    if (!order) return null;
    const statusConfig = ORDER_STATUSES.find(s => s.value === order.status);
    return {
      status: order.status,
      label: statusConfig?.label || order.status,
      color: statusConfig?.color || '#666',
    };
  }

  getOrderTimeline(orderId) {
    const order = this.getOrder(orderId);
    if (!order) return [];
    return order.timeline || [];
  }

  updateOrderStatus(orderId, status) {
    const orders = this.#stateManager.getState('orders');
    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) return { success: false, error: 'Order not found' };

    const validStatus = ORDER_STATUSES.find(s => s.value === status);
    if (!validStatus) return { success: false, error: 'Invalid status' };

    const updated = [...orders];
    updated[index] = {
      ...updated[index],
      status,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...updated[index].timeline,
        { status, timestamp: new Date().toISOString(), label: validStatus.label },
      ],
    };

    this.#stateManager.setState({ orders: updated });
    this.#persist();
    return { success: true, order: updated[index] };
  }
}
