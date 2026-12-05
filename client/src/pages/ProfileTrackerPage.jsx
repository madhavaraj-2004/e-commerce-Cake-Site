import React, { useState, useEffect } from 'react';
import {
  User,
  MapPin,
  CheckCircle2,
  Flame,
  Sparkles,
  Truck,
  RotateCcw,
  ShieldCheck,
  Phone,
  AlertCircle,
  LogIn
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const STAGES = [
  { key: 'Order Confirmed', title: 'Confirmed', icon: CheckCircle2, desc: 'Slot locked' },
  { key: 'Baking', title: 'Baking', icon: Flame, desc: 'Sponge in oven' },
  { key: 'Decorating', title: 'Decorating', icon: Sparkles, desc: 'Artisan finish' },
  { key: 'Out for Delivery', title: 'In Transit', icon: Truck, desc: 'Chilled courier' },
  { key: 'Delivered', title: 'Delivered', icon: CheckCircle2, desc: 'Handed over' }
];

export default function ProfileTrackerPage({ navigate }) {
  const { reorderPastCake } = useCart();
  const { user, isAuthenticated, authFetch } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/orders');
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setOrders(data.data);
        const params = new URLSearchParams(window.location.search);
        const orderIdParam = params.get('orderId');
        if (orderIdParam) {
          const found = data.data.find((o) => o.orderId === orderIdParam);
          setSelectedOrder(found || data.data[0]);
        } else {
          setSelectedOrder(data.data[0]);
        }
      } else {
        setOrders([]);
        setSelectedOrder(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStageIndex = (status) => {
    const idx = STAGES.findIndex((s) => s.key === status);
    return idx === -1 ? 0 : idx;
  };

  const handleAdvanceSimulation = async () => {
    if (!selectedOrder) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const currentIdx = getStageIndex(selectedOrder.status);
    if (currentIdx >= STAGES.length - 1) return;

    const nextStage = STAGES[currentIdx + 1].key;
    setIsUpdatingStatus(true);

    try {
      const res = await authFetch(`/api/orders/${selectedOrder.orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStage,
          note: `Advanced to ${nextStage}`
        })
      });
      const data = await res.json();
      if (data.success) {
        setSelectedOrder(data.data);
        setOrders((prev) => prev.map((o) => (o.orderId === data.data.orderId ? data.data : o)));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleReorder = (order) => {
    reorderPastCake(order);
    navigate('/checkout');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-7 pb-20">
      {/* Header */}
      <div className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-7 rounded-2xl border border-brownie-milkChoco shadow-brownie-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brownie-caramel uppercase tracking-widest mb-1">
            <User className="w-3.5 h-3.5" />
            {isAuthenticated ? `${user.name} • ${user.role}` : 'Order Tracker & History'}
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brownie-cream">
            My Artisan Orders
          </h1>
          <p className="text-xs text-brownie-muted mt-0.5">
            {isAuthenticated
              ? `Signed in as ${user.email}`
              : 'Track kitchen progress or sign in to sync your personal order history.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!isAuthenticated && (
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2.5 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream text-xs font-bold flex items-center gap-1.5 shadow-caramel-glow"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
          {selectedOrder && (
            <div className="bg-brownie-base px-4 py-2.5 rounded-2xl border border-brownie-milkChoco text-right">
              <span className="text-[10px] font-bold text-brownie-muted uppercase block">Active Order</span>
              <span className="font-mono font-black text-sm text-brownie-rose">
                #{selectedOrder.orderId}
              </span>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-brownie-card animate-pulse border border-brownie-milkChoco" />
      ) : selectedOrder ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {/* Main Tracker */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-7 rounded-2xl border border-brownie-milkChoco shadow-brownie-card space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brownie-milkChoco pb-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-brownie-rose text-brownie-cream">
                    {selectedOrder.status}
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-brownie-cream mt-2">
                    {selectedOrder.cakeDetails?.title || 'Artisan Celebration Cake'}
                  </h2>
                </div>

                <div className="sm:text-right">
                  <span className="text-[11px] text-brownie-muted block">Delivery</span>
                  <p className="font-bold text-sm text-brownie-cream">{selectedOrder.deliveryDate}</p>
                  <p className="text-[11px] text-brownie-caramel font-semibold">{selectedOrder.deliverySlot}</p>
                </div>
              </div>

              {/* 5-Stage Progress */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {STAGES.map((stage, idx) => {
                  const currentIdx = getStageIndex(selectedOrder.status);
                  const isDone = idx < currentIdx;
                  const isCurrent = idx === currentIdx;
                  const Icon = stage.icon;

                  return (
                    <div key={stage.key} className="flex flex-col items-center text-center space-y-2">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                          isDone
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                            : isCurrent
                            ? 'bg-brownie-caramel text-brownie-cream shadow-caramel-glow scale-105'
                            : 'bg-brownie-base text-brownie-muted/40 border border-brownie-milkChoco'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4
                          className={`text-xs font-bold ${
                            isCurrent
                              ? 'text-brownie-caramel'
                              : isDone
                              ? 'text-brownie-cream'
                              : 'text-brownie-muted/50'
                          }`}
                        >
                          {stage.title}
                        </h4>
                        <p className="text-[10px] text-brownie-muted mt-0.5">{stage.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-2xl bg-brownie-base border border-brownie-milkChoco flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-brownie-muted">
                  Kitchen updates sync live across baking & dispatch.
                </span>
                <button
                  onClick={handleAdvanceSimulation}
                  disabled={isUpdatingStatus || getStageIndex(selectedOrder.status) >= STAGES.length - 1}
                  className="px-4 py-2 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover disabled:opacity-40 text-brownie-cream text-xs font-bold transition-all shrink-0"
                >
                  {isUpdatingStatus ? 'Updating...' : isAuthenticated ? 'Simulate Next Stage →' : 'Sign In to Simulate'}
                </button>
              </div>

              {/* Timeline */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-[11px] uppercase tracking-wider text-brownie-muted">
                  Kitchen Log
                </h4>
                <div className="space-y-2">
                  {selectedOrder.statusHistory?.map((hist, hIdx) => (
                    <div
                      key={hIdx}
                      className="p-3 bg-brownie-base/80 rounded-xl border border-brownie-milkChoco text-xs flex items-start justify-between gap-4"
                    >
                      <div>
                        <span className="font-bold text-brownie-cream">{hist.status}</span>
                        <p className="text-brownie-muted mt-0.5">{hist.note}</p>
                      </div>
                      <span className="text-[10px] text-brownie-muted font-mono shrink-0">
                        {new Date(hist.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <div className="bg-brownie-card/85 backdrop-blur-md p-5 rounded-2xl border border-brownie-milkChoco shadow-brownie-card space-y-4">
              <h3 className="font-serif text-lg font-bold text-brownie-cream">Assigned Patisserie</h3>

              <div className="space-y-1.5">
                <div className="font-bold text-sm text-brownie-cream">
                  {selectedOrder.baker?.name || 'Chef Ananya Sharma'}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-brownie-muted">
                  <MapPin className="w-3.5 h-3.5 text-brownie-caramel" />
                  <span>{selectedOrder.baker?.area || 'Indiranagar'}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-brownie-muted">
                  <Phone className="w-3.5 h-3.5 text-brownie-caramel" />
                  <span>{selectedOrder.baker?.phone || '+91 98450 12345'}</span>
                </div>
              </div>

              <div className="p-3 bg-brownie-base rounded-xl border border-brownie-milkChoco text-[11px] text-brownie-muted space-y-1">
                <div className="flex items-center gap-1.5 text-brownie-cream font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-brownie-rose" />
                  <span>Non-Cancellable Lock</span>
                </div>
                <p>Committed to kitchen prep; cancellation disabled.</p>
              </div>

              <button
                onClick={() => handleReorder(selectedOrder)}
                className="w-full py-3 rounded-xl bg-brownie-caramel hover:bg-brownie-caramelHover text-brownie-cream font-bold text-xs flex items-center justify-center gap-2 shadow-caramel-glow transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Re-Order This Cake</span>
              </button>
            </div>

            <div className="bg-brownie-card/85 backdrop-blur-md p-5 rounded-2xl border border-brownie-milkChoco shadow-brownie-card space-y-3.5">
              <h3 className="font-serif text-lg font-bold text-brownie-cream">Order History</h3>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    onClick={() => setSelectedOrder(ord)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                      selectedOrder.orderId === ord.orderId
                        ? 'border-brownie-caramel bg-brownie-caramel/10'
                        : 'border-brownie-milkChoco bg-brownie-base/75 hover:border-brownie-caramel/50'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-brownie-cream">#{ord.orderId}</span>
                      <p className="text-[11px] text-brownie-muted truncate max-w-[150px]">
                        {ord.cakeDetails?.title || ord.cakeDetails?.flavor}
                      </p>
                      <span className="text-[10px] text-brownie-rose font-semibold">{ord.deliveryDate}</span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-black text-brownie-warmCream">
                        ₹{ord.pricingBreakdown?.totalAmount}
                      </span>
                      <span className="block text-[10px] font-bold text-emerald-300">
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-brownie-card rounded-2xl p-12 text-center border border-brownie-milkChoco space-y-4">
          <AlertCircle className="w-10 h-10 text-brownie-caramel mx-auto" />
          <h3 className="font-serif text-xl font-bold text-brownie-cream">No Orders Found</h3>
          <p className="text-xs text-brownie-muted">Browse our catalog or build a bespoke cake to place your first order.</p>
          <button
            onClick={() => navigate('/customizer')}
            className="px-6 py-2.5 rounded-xl bg-brownie-caramel text-brownie-cream font-bold text-xs shadow-caramel-glow"
          >
            Design a Cake
          </button>
        </div>
      )}
    </div>
  );
}
