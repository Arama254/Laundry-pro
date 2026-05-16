import { useState } from 'react';

export function useOrders(businessConfig, recordTransaction, searchCustomer) {
  const [orders, setOrders] = useState([]);
  
  // Creates a brand new laundry record
  const createOrder = (customerData, orderDetails) => {
    const { name, phone } = customerData;
    const { unitType, quantity, isPaid } = orderDetails; // unitType: 'kg' or 'pieces'

    // 1. Calculate base cost using current active rates from Settings Panel
    const rate = unitType === 'kg' ? businessConfig.kgRate : businessConfig.piecesRate;
    const subtotal = rate * (parseFloat(quantity) || 0);

    // 2. Factor in operating cost to check project margin safety
    const estimatedCost = (businessConfig.dailyOperatingCost / 10) * (parseFloat(quantity) || 1); 
    const profitMargin = subtotal > 0 ? ((subtotal - estimatedCost) / subtotal) * 100 : 0;

    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      customerName: name,
      customerPhone: phone,
      unitType,
      quantity: parseFloat(quantity),
      totalPrice: subtotal,
      profitMargin: profitMargin.toFixed(1),
      status: 'Received',
      paymentStatus: isPaid ? 'Paid' : 'Unpaid',
      handledBy: businessConfig.userName, // Pins the active user to this log
      date: new Date().toISOString()
    };

    // 3. Update active application orders state
    setOrders(prev => [newOrder, ...prev]);

    // 4. Automatically push to finances depending on payment status
    if (recordTransaction) {
      if (isPaid) {
        recordTransaction(subtotal, 'income_cash', `Order ${newOrder.id} - ${name}`);
      } else {
        // Log as outstanding debt under their profile instantly
        recordTransaction(subtotal, 'debt_incurred', `Unpaid Order ${newOrder.id} - ${name}`, phone);
      }
    }

    return newOrder;
  };

  // Helper to mark an order as fully ready/collected
  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  return { orders, createOrder, updateOrderStatus };
}
