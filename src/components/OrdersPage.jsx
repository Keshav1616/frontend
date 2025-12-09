// OrdersPage.jsx - TIMER LOGIC
import { useSelector, useDispatch } from 'react-redux'
import { tickOrderTimer, updateOrderStatus } from '../store/OrdersSlice'
import { useState, useEffect } from 'react'

export default function OrdersPage() {
  const dispatch = useDispatch()
  const orders = useSelector(state => state.orders.orders || [])
  const [timeLeft, setTimeLeft] = useState({})

  // ✅ LIVE COUNTDOWN EVERY 30 SECONDS
  useEffect(() => {
    const interval = setInterval(() => {
      const updates = {}
      
      orders.forEach(order => {
        if (order.status === 'confirmed' || order.status === 'out-for-delivery') {
          const now = Date.now()
          const diff = order.eta - now
          
          if (diff > 0) {
            const minutes = Math.ceil(diff / 60000)
            updates[order.id] = minutes
            
            // ✅ AUTO UPDATE STATUS WHEN TIME EXPIRES
            if (minutes <= 1 && order.status === 'confirmed') {
              setTimeout(() => {
                dispatch(updateOrderStatus({ id: order.id, status: 'out-for-delivery' }))
              }, 1000)
            }
            if (minutes <= 1 && order.status === 'out-for-delivery') {
              setTimeout(() => {
                dispatch(updateOrderStatus({ id: order.id, status: 'delivered' }))
              }, 1000)
            }
          } else {
            updates[order.id] = 0
          }
        }
      })
      
      setTimeLeft(updates)
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [orders, dispatch])

  const formatTime = (orderId) => {
    const minutes = timeLeft[orderId]
    if (!minutes || minutes <= 0) return 'Delivered!'
    if (minutes === 1) return '1 min ⏳'
    return `${minutes} mins ⏰`
  }

  // ✅ RENDER ORDERS
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 text-white pt-20">
      {/* ... rest of your JSX ... */}
      
      {orders.slice().reverse().map(order => (
        <div key={order.id} className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 mb-6">
          {/* TIMER DISPLAY */}
          {(order.status === 'confirmed' || order.status === 'out-for-delivery') && (
            <div className="mb-4 p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/40 rounded-2xl text-center font-bold text-xl text-yellow-400 animate-pulse">
              ⏱️ {formatTime(order.id)}
            </div>
          )}
          
          {/* STATUS */}
          <div className={`inline-flex px-4 py-2 rounded-full text-sm font-bold mb-4 ${
            order.status === 'delivered' ? 'bg-emerald-500/30 text-emerald-400 border-emerald-500/50' :
            order.status === 'out-for-delivery' ? 'bg-yellow-500/30 text-yellow-400 border-yellow-500/50' :
            'bg-blue-500/30 text-blue-400 border-blue-500/50'
          }`}>
            {order.status.toUpperCase()}
          </div>
          
          {/* Order details... */}
        </div>
      ))}
    </div>
  )
}
