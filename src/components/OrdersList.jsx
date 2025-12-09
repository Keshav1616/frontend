import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import Navbar from './Navbar'

export default function OrdersPage() {
  const app = useSelector(state => state.app)
  const orders = app.orders || []

  // Live timer updates
  const [timeLeft, setTimeLeft] = useState({})

  // Countdown timer for each order
  useEffect(() => {
    const interval = setInterval(() => {
      const updates = {}
      orders.forEach(order => {
        if (order.status === 'confirmed' || order.status === 'out-for-delivery') {
          const now = Date.now()
          const eta = order.eta || (order.status === 'confirmed' ? now + 20*60*1000 : now + 5*60*1000)
          const diff = eta - now
          
          if (diff > 0) {
            const minutes = Math.ceil(diff / 60000)
            updates[order.id] = minutes
          } else {
            updates[order.id] = 0
          }
        }
      })
      setTimeLeft(updates)
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [orders])

  const formatTime = (minutes) => {
    if (minutes <= 0) return 'Delivered!'
    if (minutes === 1) return '1 min'
    return `${minutes} mins`
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'delivered': return 'bg-emerald-500/20 text-emerald-400'
      case 'out-for-delivery': return 'bg-yellow-500/20 text-yellow-400'
      case 'confirmed': return 'bg-sky-500/20 text-sky-400'
      default: return 'bg-slate-500/20 text-slate-400'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 text-white pt-20">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            My Orders ({orders.length})
          </h1>
          <p className="text-slate-400 text-lg">Track your recent orders and delivery status</p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-16 text-center">
            <div className="text-8xl mb-8 opacity-50">📦</div>
            <h2 className="text-3xl font-bold text-slate-400 mb-4">No orders yet</h2>
            <p className="text-xl text-slate-500 mb-8">
              Your order history will appear here once you place your first order
            </p>
            <button className="px-12 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-bold text-xl rounded-3xl shadow-2xl hover:shadow-3xl">
              🛒 Order Now
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.slice().reverse().map(order => (
              <div key={order.id} className="group bg-gradient-to-b from-slate-900/80 to-slate-950/80 backdrop-blur-sm rounded-3xl p-8 border border-slate-800/50 hover:border-emerald-500/50 hover:shadow-2xl transition-all duration-300">
                {/* Order Header */}
                <div className="flex justify-between items-start mb-6 pb-6 border-b border-slate-800">
                  <div>
                    <h3 className="text-2xl font-black text-white mb-1">
                      Order #{order.id.slice(-6).toUpperCase()}
                    </h3>
                    <p className="text-sm text-slate-400">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  
                  {/* LIVE COUNTDOWN TIMER */}
                  {(order.status === 'confirmed' || order.status === 'out-for-delivery') && (
                    <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50 px-6 py-3 rounded-2xl font-bold text-lg text-yellow-400 animate-pulse">
                      ⏱️ {formatTime(timeLeft[order.id])}
                    </div>
                  )}
                  
                  {/* Status Badge */}
                  <span className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                    {order.status === 'confirmed' && '🔄 Confirmed'}
                    {order.status === 'out-for-delivery' && '🚚 On the Way'}
                    {order.status === 'delivered' && '✅ Delivered'}
                  </span>
                </div>

                {/* Order Details */}
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-start">
                    <p className="text-slate-300 text-lg">📍 Delivering to:</p>
                    <span className="font-bold text-emerald-400 text-xl">₹{order.total.toFixed(0)}</span>
                  </div>
                  <p className="text-slate-400 p-4 bg-slate-800/50 rounded-2xl">{order.address}</p>
                  
                  {/* Items List */}
                  <div className="space-y-2">
                    <p className="font-semibold text-slate-300 mb-3">Items:</p>
                    {order.items.slice(0, 3).map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.name} ×{item.quantity}</span>
                        <span>₹{(item.price * item.quantity).toFixed(0)}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-xs text-slate-500">+{order.items.length - 3} more items</p>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="relative pt-6">
                  <div className="flex items-center space-x-4">
                    <div className="flex-1 h-2 bg-slate-800 rounded-full">
                      <div 
                        className={`h-2 rounded-full transition-all duration-1000 ${
                          order.status === 'delivered' ? 'bg-emerald-500' :
                          order.status === 'out-for-delivery' ? 'bg-yellow-500 w-2/3' :
                          'bg-sky-500 w-1/3'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-bold text-emerald-400">
                      {order.status === 'delivered' ? '100%' :
                       order.status === 'out-for-delivery' ? '67%' : '33%'}
                    </span>
                  </div>
                  
                  {/* Progress Steps */}
                  <div className="flex justify-between items-center mt-4 text-xs">
                    <span className={`px-2 py-1 rounded-full ${order.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/50 text-slate-500'}`}>
                      Order Confirmed
                    </span>
                    <div className="w-16 h-1 bg-slate-700 mx-2" />
                    <span className={`px-2 py-1 rounded-full ${
                      order.status === 'delivered' || order.status === 'out-for-delivery' 
                      ? 'bg-yellow-500/20 text-yellow-400' 
                      : 'bg-slate-700/50 text-slate-500'
                    }`}>
                      Out for Delivery
                    </span>
                    <div className="w-16 h-1 bg-slate-700 mx-2" />
                    <span className={`px-2 py-1 rounded-full ${
                      order.status === 'delivered' 
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : 'bg-slate-700/50 text-slate-500'
                    }`}>
                      Delivered
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
