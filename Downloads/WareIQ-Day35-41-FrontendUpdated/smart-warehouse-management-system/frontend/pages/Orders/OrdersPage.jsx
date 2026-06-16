import { motion } from "framer-motion";
import { ClipboardList, PackageCheck, Plus, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import EmptyState from "../../src/components/ui/EmptyState";
import KpiCard from "../../src/components/ui/KPICard";
import Pagination from "../../src/components/ui/Pagination";
import SectionHeader from "../../src/components/ui/PageHeader";
import { wareiqApi } from "../../src/services/wareiqApi";
import CreateOrderForm from "./CreateOrderForm";
import DispatchUpdateForm from "./DispatchUpdateForm";
import OrderDetailsPage from "./OrderDetailsPage";
import OrderFilters from "./OrderFilters";
import OrdersTable from "./OrdersTable";

const PAGE_SIZE = 5;

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDispatchForm, setShowDispatchForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // ─── Load orders on mount ────────────────────────────────────────────────
  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        setLoading(true);
        const items = await wareiqApi.orders(); // ✅ FIXED: was wareiqApi.orders() but method didn't exist
        if (!active) return;
        setOrders(items);
        setSelectedOrder((current) => current || items[0] || null);
        setError("");
      } catch (err) {
        if (active)
          setError(err.response?.data?.detail || err.message || "Unable to load orders");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => { active = false; };
  }, []);

  // ─── Derived state ───────────────────────────────────────────────────────
  const filteredOrders = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return orders.filter((order) => {
      const matchesSearch = [
        order.id,
        order.order_number,
        order.customer_name,
        order.product_name,
        order.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);
      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const visibleOrders = filteredOrders.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  // KPI counts
  const openOrders = orders.filter((o) =>
    ["Pending", "Picking"].includes(o.status)
  ).length;
  const packedOrders = orders.filter((o) => o.status === "Packed").length;
  const dispatchedOrders = orders.filter((o) => o.status === "Dispatched").length;

  // ─── Actions ─────────────────────────────────────────────────────────────

  /** Create new order via POST /api/orders/ */
  const handleCreateOrder = async (values) => {
    try {
      setActionLoading(true);
      const newOrder = await wareiqApi.createOrder(values); // ✅ FIXED: method now exists
      setOrders((prev) => [newOrder, ...prev]);
      setSelectedOrder(newOrder);
      setShowCreateForm(false);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to create order.");
    } finally {
      setActionLoading(false);
    }
  };

  /** Update order status via PATCH /api/orders/:id/status/ */
  const handleStatusUpdate = async (newStatus) => {
    if (!selectedOrder) return;
    try {
      setActionLoading(true);
      const updated = await wareiqApi.updateOrderStatus(selectedOrder.id, newStatus); // ✅ FIXED: was (selectedOrder, values)
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? updated : o))
      );
      setSelectedOrder(updated);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update status.");
    } finally {
      setActionLoading(false);
    }
  };

  /** Full dispatch confirmation via POST /api/dispatch/ */
  const handleDispatch = async (values) => {
    if (!selectedOrder) return;
    try {
      setActionLoading(true);
      const result = await wareiqApi.confirmDispatch({
        order_id: selectedOrder.id,
        ...values,
      });
      // After dispatch, order status becomes Dispatched
      const updatedOrder = { ...selectedOrder, status: "Dispatched" };
      setOrders((prev) =>
        prev.map((o) => (o.id === selectedOrder.id ? updatedOrder : o))
      );
      setSelectedOrder(updatedOrder);
      setShowDispatchForm(false);
      return result; // { dispatch, invoice } — pass to form for display
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to confirm dispatch.");
    } finally {
      setActionLoading(false);
    }
  };

  /** Delete order via DELETE /api/orders/:id/ */
  const handleDeleteOrder = async (order) => {
    if (!window.confirm(`Delete Order #${order.order_number || order.id}?`)) return;
    try {
      await wareiqApi.deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      setSelectedOrder((current) =>
        current?.id === order.id ? null : current
      );
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete order.");
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="min-h-screen bg-background p-4 text-textPrimary sm:p-6 lg:p-8"
    >
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Header */}
        <SectionHeader
          title="Order Management"
          description="Monitor fulfillment workflow from approval through dispatch and delivery."
          actions={
            <button
              type="button"
              onClick={() => { setShowCreateForm(true); setShowDispatchForm(false); }}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primaryHover"
            >
              <Plus className="h-4 w-4" />
              Create Order
            </button>
          }
        />

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard
            title="Open Orders"
            value={openOrders}
            helper="Pending & picking"
            icon={ClipboardList}
            tone="primary"
          />
          <KpiCard
            title="Packed"
            value={packedOrders}
            helper="Ready for dispatch"
            icon={PackageCheck}
            tone="success"
          />
          <KpiCard
            title="Dispatched"
            value={dispatchedOrders}
            helper="In active transit"
            icon={Truck}
            tone="sidebar"
          />
        </div>

        {/* Create Order Form */}
        {showCreateForm && (
          <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-textPrimary">
              New Order
            </h2>
            <CreateOrderForm
              onSubmit={handleCreateOrder}
              onCancel={() => setShowCreateForm(false)}
              loading={actionLoading}
            />
          </div>
        )}

        {/* Dispatch Confirm Form */}
        {showDispatchForm && selectedOrder && (
          <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-textPrimary">
              Confirm Dispatch — Order #{selectedOrder.order_number || selectedOrder.id}
            </h2>
            <DispatchUpdateForm
              order={selectedOrder}
              onSubmit={handleDispatch}
              onCancel={() => setShowDispatchForm(false)}
              loading={actionLoading}
            />
          </div>
        )}

        {/* Filters */}
        <OrderFilters
          searchTerm={searchTerm}
          status={statusFilter}
          onSearchTermChange={(value) => { setSearchTerm(value); setPage(1); }}
          onStatusChange={(value) => { setStatusFilter(value); setPage(1); }}
        />

        {/* Table / States */}
        {loading ? (
          <div className="rounded-lg border border-border bg-surface p-6 text-sm font-bold text-textSecondary shadow-sm">
            Loading orders…
          </div>
        ) : error ? (
          <div className="rounded-lg border border-border bg-surface p-6 text-sm font-bold text-danger shadow-sm">
            {error}
          </div>
        ) : visibleOrders.length ? (
          <>
            <OrdersTable
              orders={visibleOrders}
              selectedOrder={selectedOrder}
              onView={setSelectedOrder}
              onDelete={handleDeleteOrder}
            />
            <Pagination
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
              totalItems={filteredOrders.length}
              pageSize={PAGE_SIZE}
            />
          </>
        ) : (
          <EmptyState />
        )}

        {/* Order Detail Panel */}
        {selectedOrder && !showCreateForm && !showDispatchForm && (
          <OrderDetailsPage
            order={selectedOrder}
            onStatusChange={handleStatusUpdate}
            onDispatch={() => setShowDispatchForm(true)}
            actionLoading={actionLoading}
          />
        )}
      </div>
    </motion.div>
  );
}