import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Calendar,
  Download,
  Trash2,
  Search,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Phone,
  RefreshCw,
  Users,
  Package,
  Mail,
  UserCheck,
  UserX
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminPage({ navigate }) {
  const { authFetch, user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'customers'

  // Orders state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');

  // Customers state
  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [customerSearch, setCustomerSearch] = useState('');

  // Bulk delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmationInput, setConfirmationInput] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [bulkDeleteError, setBulkDeleteError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchOrders();
  }, [startDate, endDate, statusFilter, isAdmin]);

  useEffect(() => {
    if (isAdmin && activeTab === 'customers') {
      fetchCustomers();
    }
  }, [activeTab, isAdmin]);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const res = await authFetch(`/api/admin/orders?${params.toString()}`);
      if (res.status === 401 || res.status === 403) {
        navigate('/');
        return;
      }
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      setLoadingCustomers(true);
      const res = await authFetch('/api/admin/customers');
      if (res.status === 401 || res.status === 403) {
        navigate('/');
        return;
      }
      const data = await res.json();
      if (data.success) {
        setCustomers(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCustomers(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await authFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          note: `Admin updated stage to ${newStatus}`
        })
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.data : o)));
        showToast(`Order #${orderId} updated to ${newStatus}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Authenticated CSV download via Bearer header -> Blob
  const handleExportCsv = async () => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const res = await authFetch(`/api/admin/orders/export-csv?${params.toString()}`);
      if (!res.ok) {
        showToast('Failed to export CSV report.');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BakerNest_Orders_${startDate || 'all'}_to_${endDate || 'latest'}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast('CSV report downloaded.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleExecuteBulkDelete = async () => {
    setBulkDeleteError('');
    if (confirmationInput !== 'PERMANENTLY DELETE') {
      setBulkDeleteError('Type exact phrase "PERMANENTLY DELETE" to authorize.');
      return;
    }

    if (!startDate || !endDate) {
      setBulkDeleteError('Select both Start Date and End Date boundaries.');
      return;
    }

    setIsDeleting(true);
    try {
      const res = await authFetch('/api/admin/orders/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate,
          endDate,
          confirmationText: confirmationInput
        })
      });

      const data = await res.json();
      if (data.success) {
        setShowDeleteModal(false);
        setConfirmationInput('');
        showToast(data.message || `Deleted ${data.deletedCount} orders.`);
        fetchOrders();
      } else {
        setBulkDeleteError(data.message || 'Deletion failed.');
      }
    } catch (err) {
      console.error(err);
      setBulkDeleteError('Error connecting to deletion endpoint.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleCustomerActive = async (cust) => {
    try {
      const res = await authFetch(`/api/admin/customers/${cust.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !cust.isActive })
      });
      const data = await res.json();
      if (data.success) {
        setCustomers((prev) =>
          prev.map((c) => (c.id === cust.id ? { ...c, isActive: data.data.isActive } : c))
        );
        showToast(`${cust.name} ${data.data.isActive ? 'activated' : 'suspended'}.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCustomer = async (cust) => {
    if (cust.id === user?.id) return;
    try {
      const res = await authFetch(`/api/admin/customers/${cust.id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setCustomers((prev) => prev.filter((c) => c.id !== cust.id));
        showToast(`Removed customer record for ${cust.name}.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const showToast = (msg) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(''), 3500);
  };

  const filteredOrders = orders.filter((o) => {
    if (!orderSearch) return true;
    const match = (
      o.orderId +
      ' ' +
      (o.customer?.name || '') +
      ' ' +
      (o.customer?.phone || '') +
      ' ' +
      (o.cakeDetails?.title || '') +
      ' ' +
      (o.cakeDetails?.flavor || '')
    ).toLowerCase();
    return match.includes(orderSearch.toLowerCase());
  });

  const filteredCustomers = customers.filter((c) => {
    if (!customerSearch) return true;
    const match = (
      c.name +
      ' ' +
      c.email +
      ' ' +
      (c.phone || '') +
      ' ' +
      (c.address?.area || '')
    ).toLowerCase();
    return match.includes(customerSearch.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto space-y-7 pb-20">
      {/* Header */}
      <div className="bg-brownie-card/85 backdrop-blur-md p-5 sm:p-7 rounded-2xl border border-brownie-milkChoco shadow-brownie-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brownie-rose uppercase tracking-widest mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Portal • Authenticated as {user?.name}
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brownie-cream">
            Operations & Customer Management
          </h1>
          <p className="text-xs text-brownie-muted mt-0.5">
            Live orders, UPI/COD tracking, customer records, CSV reports, and bulk cleanup.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-brownie-base p-1 rounded-2xl border border-brownie-milkChoco self-start md:self-auto">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'orders'
                ? 'bg-brownie-caramel text-brownie-cream shadow-caramel-glow'
                : 'text-brownie-muted hover:text-brownie-cream'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Orders Grid</span>
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'customers'
                ? 'bg-brownie-rose text-brownie-cream shadow-rose-glow'
                : 'text-brownie-muted hover:text-brownie-cream'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Customers</span>
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* TAB 1: ORDER MANAGEMENT GRID */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {/* Date Filter & Export Bar */}
          <div className="bg-brownie-card/85 backdrop-blur-md p-5 rounded-2xl border border-brownie-milkChoco shadow-brownie-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-brownie-milkChoco">
              <div className="flex items-center gap-2 text-xs font-bold text-brownie-cream">
                <Calendar className="w-4 h-4 text-brownie-caramel" />
                <span>Date Range & Report Controls</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleExportCsv}
                  className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV / Excel</span>
                </button>

                <button
                  onClick={() => {
                    setBulkDeleteError('');
                    setConfirmationInput('');
                    setShowDeleteModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Bulk Range Delete</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
              <div>
                <label className="block font-bold text-brownie-muted mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>

              <div>
                <label className="block font-bold text-brownie-muted mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                />
              </div>

              <div>
                <label className="block font-bold text-brownie-muted mb-1">Order Stage</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-brownie-base border border-brownie-milkChoco font-semibold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                >
                  <option value="all">All Stages</option>
                  <option value="Order Confirmed">Order Confirmed</option>
                  <option value="Baking">Baking</option>
                  <option value="Decorating">Decorating</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button
                  onClick={() => {
                    setStartDate('');
                    setEndDate('');
                    setStatusFilter('all');
                    setOrderSearch('');
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-brownie-base hover:border-brownie-caramel text-brownie-cream font-bold text-xs border border-brownie-milkChoco transition-all"
                >
                  Reset
                </button>
                <button
                  onClick={fetchOrders}
                  className="p-2 rounded-xl bg-brownie-base hover:border-brownie-caramel border border-brownie-milkChoco text-brownie-cream"
                  title="Refresh"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-brownie-milkChoco flex items-center gap-2.5">
              <Search className="w-4 h-4 text-brownie-caramel shrink-0" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by Order ID, customer, phone, or flavor..."
                className="w-full text-xs font-medium text-brownie-cream placeholder-brownie-muted/60 bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {/* Orders Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-brownie-muted px-1 font-semibold">
              <span>{filteredOrders.length} orders</span>
              <span className="text-[11px] font-bold text-brownie-rose">Zero-Cancellation Enforced</span>
            </div>

            {loadingOrders ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-60 rounded-2xl bg-brownie-card animate-pulse border border-brownie-milkChoco" />
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-brownie-card rounded-2xl p-12 text-center border border-brownie-milkChoco space-y-2">
                <Calendar className="w-9 h-9 text-brownie-caramel mx-auto" />
                <h3 className="font-serif text-lg font-bold text-brownie-cream">No orders found</h3>
                <p className="text-xs text-brownie-muted">Adjust date range or stage filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredOrders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="bg-brownie-card/85 backdrop-blur-md rounded-2xl p-5 border border-brownie-milkChoco hover:border-brownie-caramel/60 shadow-brownie-card flex flex-col justify-between transition-all"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-mono font-bold text-xs text-brownie-cream bg-brownie-base px-2.5 py-1 rounded-lg border border-brownie-milkChoco">
                            #{ord.orderId}
                          </span>
                          <p className="text-[11px] text-brownie-muted mt-1.5 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-brownie-caramel" />
                            <span>{ord.deliveryDate}</span>
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-base font-black text-brownie-caramel">
                            ₹{ord.pricingBreakdown?.totalAmount}
                          </span>
                          <div className="mt-1">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                ord.payment?.method === 'UPI'
                                  ? 'bg-brownie-warmCream text-brownie-base'
                                  : 'bg-amber-400 text-brownie-base'
                              }`}
                            >
                              {ord.payment?.method} • {ord.payment?.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-brownie-base/80 p-3 rounded-xl border border-brownie-milkChoco text-xs space-y-1.5">
                        <h4 className="font-serif font-bold text-brownie-cream leading-snug">
                          {ord.cakeDetails?.title || ord.cakeDetails?.flavor}
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brownie-card border border-brownie-milkChoco text-brownie-cream">
                            {ord.cakeDetails?.weightKg} kg
                          </span>
                          {ord.cakeDetails?.isEggless && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                              {ord.cakeDetails?.isVegan ? 'Vegan' : 'Eggless'}
                            </span>
                          )}
                          {ord.cakeDetails?.isSugarFree && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
                              Sugar-Free
                            </span>
                          )}
                        </div>
                        {ord.cakeDetails?.boardMessage && (
                          <p className="text-[11px] font-serif italic text-brownie-muted">
                            "{ord.cakeDetails.boardMessage}"
                          </p>
                        )}
                      </div>

                      <div className="text-xs space-y-1 text-brownie-muted">
                        <p className="font-bold text-brownie-cream">{ord.customer?.name}</p>
                        <p className="text-[11px] flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-brownie-caramel" />
                          <span>{ord.customer?.phone}</span>
                        </p>
                        <p className="text-[11px] flex items-center gap-1.5">
                          <MapPin className="w-3 h-3 text-brownie-caramel" />
                          <span>{ord.customer?.address?.area}, {ord.customer?.address?.city}</span>
                        </p>
                        <p className="text-[11px] text-brownie-rose font-semibold">
                          {ord.baker?.name}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3.5 mt-3 border-t border-brownie-milkChoco space-y-1.5">
                      <label className="block text-[10px] font-bold text-brownie-muted uppercase">
                        Kitchen Stage
                      </label>
                      <select
                        value={ord.status}
                        onChange={(e) => handleStatusChange(ord.orderId, e.target.value)}
                        className="w-full bg-brownie-base border border-brownie-milkChoco rounded-xl px-2.5 py-2 text-xs font-bold text-brownie-cream focus:outline-none focus:border-brownie-caramel"
                      >
                        <option value="Order Confirmed">1. Order Confirmed</option>
                        <option value="Baking">2. Baking</option>
                        <option value="Decorating">3. Decorating</option>
                        <option value="Out for Delivery">4. Out for Delivery</option>
                        <option value="Delivered">5. Delivered</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOMER DATA MANAGEMENT */}
      {activeTab === 'customers' && (
        <div className="space-y-5">
          <div className="bg-brownie-card/85 backdrop-blur-md p-5 rounded-2xl border border-brownie-milkChoco shadow-brownie-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 flex-1">
              <Search className="w-4 h-4 text-brownie-rose shrink-0" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search registered customers by name, email, phone, or area..."
                className="w-full text-xs font-medium text-brownie-cream placeholder-brownie-muted/60 bg-transparent focus:outline-none"
              />
            </div>

            <button
              onClick={fetchCustomers}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-brownie-base border border-brownie-milkChoco hover:border-brownie-rose text-xs font-bold text-brownie-cream flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Records</span>
            </button>
          </div>

          {loadingCustomers ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2].map((n) => (
                <div key={n} className="h-44 rounded-2xl bg-brownie-card animate-pulse border border-brownie-milkChoco" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredCustomers.map((cust) => (
                <div
                  key={cust.id}
                  className="bg-brownie-card/85 backdrop-blur-md rounded-2xl p-5 border border-brownie-milkChoco shadow-brownie-card flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-lg font-bold text-brownie-cream">{cust.name}</h3>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            cust.role === 'Admin'
                              ? 'bg-brownie-rose text-brownie-cream'
                              : 'bg-brownie-base border border-brownie-milkChoco text-brownie-muted'
                          }`}
                        >
                          {cust.role}
                        </span>
                      </div>
                      <p className="text-xs text-brownie-muted flex items-center gap-1.5 mt-1">
                        <Mail className="w-3.5 h-3.5 text-brownie-caramel" />
                        <span>{cust.email}</span>
                      </p>
                      {cust.phone && (
                        <p className="text-xs text-brownie-muted flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3.5 h-3.5 text-brownie-caramel" />
                          <span>{cust.phone}</span>
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                          cust.authProvider === 'google'
                            ? 'bg-brownie-warmCream text-brownie-base'
                            : 'bg-brownie-base border border-brownie-milkChoco text-brownie-muted'
                        }`}
                      >
                        {cust.authProvider === 'google' ? 'Google OAuth' : 'Email Auth'}
                      </span>
                      <span
                        className={`block text-[10px] font-bold ${
                          cust.isActive ? 'text-emerald-300' : 'text-red-300'
                        }`}
                      >
                        {cust.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs bg-brownie-base/80 p-3 rounded-xl border border-brownie-milkChoco">
                    <div>
                      <span className="text-[10px] text-brownie-muted block">Area</span>
                      <span className="font-bold text-brownie-cream truncate block">
                        {cust.address?.area || 'Bangalore'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-brownie-muted block">Orders</span>
                      <span className="font-bold text-brownie-cream">{cust.orderCount || 0}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-brownie-muted block">Spent</span>
                      <span className="font-bold text-brownie-caramel">₹{cust.totalSpent || 0}</span>
                    </div>
                  </div>

                  {cust.role !== 'Admin' && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => handleToggleCustomerActive(cust)}
                        className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                          cust.isActive
                            ? 'bg-brownie-base border-brownie-milkChoco text-brownie-muted hover:text-brownie-cream'
                            : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        }`}
                      >
                        {cust.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        <span>{cust.isActive ? 'Suspend' : 'Activate'}</span>
                      </button>

                      <button
                        onClick={() => handleDeleteCustomer(cust)}
                        className="px-3 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-[11px] font-bold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bulk Range Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brownie-card rounded-2xl max-w-lg w-full p-6 space-y-5 border border-red-500/50 shadow-brownie-card">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-brownie-cream">
                  Bulk Range Deletion
                </h3>
                <p className="text-xs text-brownie-muted mt-1">
                  Permanently deletes orders within the selected date boundaries.
                </p>
              </div>
            </div>

            <div className="bg-brownie-base p-4 rounded-xl border border-brownie-milkChoco text-xs space-y-1.5 text-brownie-muted">
              <div>
                <strong className="text-brownie-cream">Start Date: </strong>
                <span>{startDate || 'Not selected'}</span>
              </div>
              <div>
                <strong className="text-brownie-cream">End Date: </strong>
                <span>{endDate || 'Not selected'}</span>
              </div>
            </div>

            {bulkDeleteError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs font-bold">
                {bulkDeleteError}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-brownie-muted">
                Type <code className="bg-brownie-base text-red-400 px-1.5 py-0.5 rounded font-mono">PERMANENTLY DELETE</code> to confirm:
              </label>
              <input
                type="text"
                value={confirmationInput}
                onChange={(e) => setConfirmationInput(e.target.value)}
                placeholder="PERMANENTLY DELETE"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brownie-base border border-red-500/40 font-mono text-sm text-red-300 font-bold focus:outline-none focus:border-red-400"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl border border-brownie-milkChoco text-xs font-bold text-brownie-muted hover:text-brownie-cream"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteBulkDelete}
                disabled={isDeleting || confirmationInput !== 'PERMANENTLY DELETE' || !startDate || !endDate}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-bold text-xs transition-all"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Deletion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
