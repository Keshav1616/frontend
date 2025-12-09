import { createSlice, nanoid, createAction } from '@reduxjs/toolkit';

const initialState = {
  orders: [],
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    addOrder: {
      reducer(state, action) {
        state.orders.push(action.payload);
      },
      prepare({ items, total, address, paymentMethod }) {
        const id = nanoid();
        const createdAt = new Date().toISOString();
        // ✅ LIVE TIMER - 20 minutes ETA
        const eta = Date.now() + 20 * 60 * 1000; // 20 minutes from now
        
        return {
          payload: {
            id,
            items,
            total,
            address,
            paymentMethod,
            status: 'confirmed',
            createdAt,
            eta, // ✅ COUNTDOWN TIMER START
          },
        };
      },
    },
    updateOrderStatus(state, action) {
      const { id, status } = action.payload;
      const order = state.orders.find((o) => o.id === id);
      if (order) {
        order.status = status;
        // ✅ RESET ETA when status changes
        if (status === 'out-for-delivery') {
          order.eta = Date.now() + 5 * 60 * 1000; // 5 minutes remaining
        } else if (status === 'delivered') {
          order.eta = 0; // Timer complete
        }
      }
    },
  },
});

// ✅ AUTO STATUS UPDATES (for demo)
export const autoUpdateOrderStatus = createAction('orders/autoUpdateStatus');

// ✅ TIMER TICK ACTION (for live countdown)
export const tickOrderTimer = createAction('orders/tickTimer');

export const { addOrder, updateOrderStatus } = ordersSlice.actions;
export default ordersSlice.reducer;
