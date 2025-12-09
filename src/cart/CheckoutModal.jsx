import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useCart, useApp } from '../hooks/useApp';
import { clearCart } from '../store/cartSlice';
import { addOrder, updateOrderStatus } from '../store/OrdersSlice';  
import AddressManager from '../Components/AddressManager';
import { useNavigate } from 'react-router-dom';

export default function CheckoutModal({ onClose }) {
  const dispatch = useDispatch();
  const cart = useCart();
  const app = useApp();
  const [forceClosed, setForceClosed] = useState(false);
  const [manualAddress, setManualAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const navigate = useNavigate();

  // ✅ FIXED useEffect
  useEffect(() => {
    if (forceClosed) {
      onClose?.();
      navigate('/', { replace: true });
    }
  }, [forceClosed, onClose, navigate]);

  const handlePlaceOrder = () => {
    const finalAddress = app.currentAddress?.address || manualAddress.trim();
    if (!finalAddress) {
      alert('❌ Please add/select an address!');
      return;
    }
    if (!cart.items.length) {
      alert('❌ Cart is empty!');
      return;
    }

    // ✅ 1. REDUX ORDERS SLICE - TIMER START (20 mins ETA)
    const orderId = dispatch(addOrder({
      items: cart.items,
      total: cart.total,
      address: finalAddress,
      paymentMethod
    })).payload.id;

    // ✅ 2. Status timers with proper delays
    setTimeout(() => {
      dispatch(updateOrderStatus({ id: orderId, status: 'out-for-delivery' }));
    }, 5000); // 5 seconds → out-for-delivery

    setTimeout(() => {
      dispatch(updateOrderStatus({ id: orderId, status: 'delivered' }));
    }, 12000); // 12 seconds → delivered

    // 3. FIXED: Cart clear + navigate to home + layout refresh
    dispatch(clearCart());
    onClose?.();
    
    // Direct Home page pe redirect
    navigate('/', { replace: true });
    
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
      document.body.style.overflow = 'unset';
    }, 150);
    
    setForceClosed(true); 
    alert(`✅ Order placed! Payment: ${paymentMethod.toUpperCase()} | Order ID: ${orderId.slice(-6).toUpperCase()}`);
  };

  const paymentOptions = [
    { id: 'cod', label: 'Cash on Delivery' },
    { id: 'upi', label: 'UPI' },
    { id: 'card', label: 'Credit/Debit Card' },
    { id: 'netbanking', label: 'Net Banking' }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
      <div className="bg-slate-900 rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col border-2 border-slate-700">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-slate-950/50">
          <h2 className="text-2xl font-bold text-slate-100">Checkout</h2>
          <button 
            onClick={onClose}
            className="text-2xl text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 grid lg:grid-cols-[1.5fr,1.2fr] gap-0 overflow-hidden">
          {/* LEFT: Address + Payment + Summary */}
          <div className="p-6 space-y-6 overflow-y-auto border-r border-slate-800 max-h-[calc(90vh-120px)]">
            {/* Delivery Address */}
            <div>
              <h3 className="text-lg font-bold mb-3 text-slate-100">Delivery Address</h3>
              {app.currentAddress ? (
                <div className="p-4 bg-emerald-500/10 border-2 border-emerald-500 rounded-2xl mb-3">
                  <p className="font-semibold text-emerald-300">{app.currentAddress.name}</p>
                  <p className="text-sm text-slate-300">{app.currentAddress.address}</p>
                  <p className="text-xs text-slate-400">
                    {app.currentAddress.city} - {app.currentAddress.pincode}
                  </p>
                </div>
              ) : null}
              <input
                value={manualAddress}
                onChange={e => setManualAddress(e.target.value)}
                placeholder="Enter full delivery address (optional)"
                className="w-full p-4 bg-slate-800 rounded-2xl border border-slate-600 focus:border-emerald-400"
              />
              <p className="text-xs text-slate-500 mt-2">
                💡 Tip: Use the sidebar to save & select an address for future orders
              </p>
            </div>

            {/* Payment methods */}
            <div>
              <h3 className="text-lg font-bold mb-3 text-slate-100">Payment Method</h3>
              <div className="grid md:grid-cols-2 gap-3">
                {paymentOptions.map(method => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-4 rounded-2xl border text-left text-sm font-medium transition-all ${
                      paymentMethod === method.id
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-slate-700 bg-slate-900 hover:border-emerald-400'
                    }`}
                  >
                    {method.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Order summary */}
            <div className="p-4 bg-slate-800 rounded-2xl space-y-2 sticky bottom-6">
              <div className="flex justify-between text-sm">
                <span>Items ({cart.items?.length || 0})</span>
                <span>₹{cart.subtotal?.toFixed(0) || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Delivery Fee</span>
                <span>₹29</span>
              </div>
              {cart.promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-400 text-sm">
                  <span>Promo Discount</span>
                  <span>-₹{cart.promoDiscount.toFixed(0)}</span>
                </div>
              )}
              <div className="border-t border-slate-700 my-2" />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-emerald-400 text-2xl">₹{cart.total?.toFixed(0) || 0}</span>
              </div>
              {/* ✅ DELIVERY TIMER INFO */}
              <div className="text-xs text-emerald-400 mt-2 text-center font-medium">
                ⏱️ Expected delivery: ~20 mins
              </div>
            </div>
          </div>

          {/* RIGHT: Address Manager */}
          <div className="bg-slate-950/80 p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            <h3 className="text-lg font-bold mb-4 text-slate-100">Manage Addresses</h3>
            <AddressManager />
          </div>
        </div>

        {/* Place Order Button */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/50">
          <button
            onClick={handlePlaceOrder}
            disabled={!cart.items.length || (!app.currentAddress && !manualAddress.trim())}
            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ✅ Place Order ({paymentMethod.toUpperCase()}) - ₹{cart.total?.toFixed(0) || 0}
          </button>
        </div>
      </div>
    </div>
  );
}
