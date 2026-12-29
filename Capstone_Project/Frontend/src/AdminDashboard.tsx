import React, { FormEvent, useCallback, useEffect, useState } from "react";
import { apiRequest } from "./api";
import {
  Category,
  DeliveryRecord,
  InventoryHistory,
  InventoryItem,
  NotificationRecord,
  OrderRecord,
  PaymentTransaction,
  Product,
  SalesAnalytics,
  User,
} from "./types";

type AdminTab =
  | "analytics"
  | "catalog"
  | "categories"
  | "inventory"
  | "orders"
  | "payments"
  | "customers"
  | "notifications"
  | "settings";

type Props = {
  products: Product[];
  categories: Category[];
  onRefreshCatalog: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
};

export function AdminDashboard({
  products,
  categories,
  onRefreshCatalog,
  onNotice,
  onError,
}: Props) {
  const [tab, setTab] = useState<AdminTab>("analytics");
  const [analytics, setAnalytics] = useState<SalesAnalytics | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [invHistory, setInvHistory] = useState<InventoryHistory[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [cbState, setCbState] = useState<string>("CLOSED");
  const [stockDrafts, setStockDrafts] = useState<Record<number, number>>({});

  const [editingId, setEditingId] = useState<number | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodCategory, setProdCategory] = useState("Electronics");
  const [prodPrice, setProdPrice] = useState("49.99");
  const [prodStock, setProdStock] = useState("20");
  const [prodImage, setProdImage] = useState("");

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const loadAdminOps = useCallback(async () => {
    try {
      const [
        analyticsData,
        inv,
        hist,
        allOrders,
        allDeliveries,
        allPayments,
        allUsers,
        notifList,
        cb,
      ] = await Promise.all([
        apiRequest<SalesAnalytics>("/api/orders/analytics"),
        apiRequest<InventoryItem[]>("/api/inventory"),
        apiRequest<InventoryHistory[]>("/api/inventory/history"),
        apiRequest<OrderRecord[]>("/api/orders/all"),
        apiRequest<DeliveryRecord[]>("/api/deliveries/all"),
        apiRequest<PaymentTransaction[]>("/api/payments/all"),
        apiRequest<User[]>("/api/users"),
        apiRequest<NotificationRecord[]>("/api/notifications/recent"),
        apiRequest<{ circuitBreaker: string; state: string }>(
          "/api/orders/circuit-breaker"
        ),
      ]);
      setAnalytics(analyticsData);
      setInventory(inv);
      setInvHistory(hist);
      const nextDrafts: Record<number, number> = {};
      inv.forEach((item) => {
        nextDrafts[item.productId] = item.quantity;
      });
      setStockDrafts(nextDrafts);
      setOrders(allOrders);
      setDeliveries(allDeliveries);
      setPayments(allPayments);
      setCustomers(allUsers);
      setNotifications(notifList);
      setCbState(cb.state);
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Unable to load admin metrics"
      );
    }
  }, [onError]);

  useEffect(() => {
    loadAdminOps();
  }, [loadAdminOps]);

  function startEditProduct(p: Product) {
    setEditingId(p.id);
    setProdName(p.name);
    setProdDesc(p.description);
    setProdCategory(p.category);
    setProdPrice(String(p.price));
    setProdStock(String(p.stock));
    setProdImage(p.imageUrl || "");
  }

  function resetProductForm() {
    setEditingId(null);
    setProdName("");
    setProdDesc("");
    setProdCategory("Electronics");
    setProdPrice("49.99");
    setProdStock("20");
    setProdImage("");
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError("");
    const body = JSON.stringify({
      name: prodName.trim(),
      description: prodDesc.trim(),
      category: prodCategory.trim(),
      price: Number(prodPrice),
      stock: Number(prodStock),
      imageUrl: prodImage.trim() || null,
    });
    try {
      if (editingId) {
        await apiRequest<Product>(`/api/products/${editingId}`, {
          method: "PUT",
          body,
        });
        onNotice("Product updated and synced to inventory.");
      } else {
        await apiRequest<Product>("/api/products", {
          method: "POST",
          body,
        });
        onNotice("Product created and published.");
      }
      resetProductForm();
      await onRefreshCatalog();
      await loadAdminOps();
    } catch (error) {
      onError(error instanceof Error ? error.message : "Failed to save product");
    }
  }

  async function deleteProduct(id: number) {
    onError("");
    try {
      await apiRequest<void>(`/api/products/${id}`, { method: "DELETE" });
      onNotice("Product archived.");
      await onRefreshCatalog();
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Failed to archive product"
      );
    }
  }

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError("");
    try {
      await apiRequest<Category>("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: catName.trim(), description: catDesc.trim() }),
      });
      setCatName("");
      setCatDesc("");
      onNotice("Category created.");
      await onRefreshCatalog();
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Failed to create category"
      );
    }
  }

  async function archiveCategory(id: number) {
    onError("");
    try {
      await apiRequest<void>(`/api/categories/${id}`, { method: "DELETE" });
      onNotice("Category archived.");
      await onRefreshCatalog();
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Failed to archive category"
      );
    }
  }

  async function saveStock(productId: number) {
    onError("");
    try {
      const updated = await apiRequest<InventoryItem>(
        `/api/inventory/${productId}`,
        {
          method: "PUT",
          body: JSON.stringify({ quantity: stockDrafts[productId] ?? 0 }),
        }
      );
      setInventory((prev) =>
        prev.map((item) => (item.productId === productId ? updated : item))
      );
      onNotice(`Stock updated for ${updated.productName}.`);
      await loadAdminOps();
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Failed to update inventory"
      );
    }
  }

  async function updateOrderStatus(orderId: number, status: string) {
    onError("");
    try {
      await apiRequest<OrderRecord>(`/api/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      onNotice(`Order #${orderId} updated to ${status}.`);
      await loadAdminOps();
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Failed to update order status"
      );
    }
  }

  async function advanceDelivery(orderId: number) {
    onError("");
    try {
      const updated = await apiRequest<DeliveryRecord>(
        `/api/deliveries/order/${orderId}/advance`,
        { method: "POST" }
      );
      onNotice(`Order #${orderId} delivery moved to ${updated.status}.`);
      await loadAdminOps();
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Failed to advance delivery"
      );
    }
  }

  async function refundPayment(orderId: number) {
    onError("");
    try {
      await apiRequest<PaymentTransaction>(
        `/api/payments/order/${orderId}/refund`,
        { method: "POST" }
      );
      onNotice(`Payment for Order #${orderId} refunded.`);
      await loadAdminOps();
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Failed to refund payment"
      );
    }
  }

  async function toggleCustomerStatus(u: User) {
    onError("");
    try {
      await apiRequest<User>(`/api/users/${u.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ active: !u.active }),
      });
      onNotice(`User ${u.email} ${!u.active ? "activated" : "deactivated"}.`);
      await loadAdminOps();
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Failed to update user status"
      );
    }
  }

  const navTabs: { id: AdminTab; label: string }[] = [
    { id: "analytics", label: "Dashboard & Analytics" },
    { id: "catalog", label: `Products (${products.length})` },
    { id: "categories", label: `Categories (${categories.length})` },
    { id: "inventory", label: `Inventory (${inventory.length})` },
    { id: "orders", label: `Orders (${orders.length})` },
    { id: "payments", label: `Payments (${payments.length})` },
    { id: "customers", label: `Customers (${customers.length})` },
    { id: "notifications", label: `Notifications (${notifications.length})` },
    { id: "settings", label: "Settings" },
  ];

  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ADMINISTRATION · ROLE-BASED ACCESS CONTROL</p>
          <h1>Enterprise Operations Console</h1>
        </div>
        <button type="button" className="btn btn-outline" onClick={loadAdminOps}>
          Refresh Live Data
        </button>
      </div>

      <div className="tab-row" role="tablist" aria-label="Admin sections">
        {navTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`btn ${tab === t.id ? "btn-primary" : "btn-outline"}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "analytics" && (
        <div className="admin-grid">
          <div className="kpi-grid panel-wide">
            <div className="kpi-card">
              <span>Total Orders</span>
              <strong>{analytics?.totalOrders ?? orders.length}</strong>
            </div>
            <div className="kpi-card">
              <span>Gross Revenue</span>
              <strong>
                ${(analytics?.totalRevenue ?? 0).toFixed(2)}
              </strong>
            </div>
            <div className="kpi-card">
              <span>Average Order Value</span>
              <strong>
                ${(analytics?.averageOrderValue ?? 0).toFixed(2)}
              </strong>
            </div>
            <div className="kpi-card">
              <span>Low Stock SKUs</span>
              <strong>
                {
                  inventory.filter((i) => i.quantity <= i.lowStockThreshold)
                    .length
                }
              </strong>
            </div>
          </div>

          <div className="panel-card panel-wide">
            <h2>Order Status Breakdown</h2>
            <div className="status-bars">
              {analytics &&
                Object.entries(analytics.statusBreakdown).map(
                  ([status, count]) => {
                    const max = Math.max(1, analytics.totalOrders);
                    const pct = Math.round((count / max) * 100);
                    return (
                      <div key={status} className="bar-row">
                        <span className="bar-label">{status}</span>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="bar-val">{count}</span>
                      </div>
                    );
                  }
                )}
            </div>
          </div>
        </div>
      )}

      {tab === "catalog" && (
        <div className="admin-grid">
          <form className="panel-card" onSubmit={saveProduct}>
            <h2>{editingId ? `Edit Product #${editingId}` : "Add New Product"}</h2>
            <div className="field">
              <label htmlFor="admin-prod-name">Product name</label>
              <input
                id="admin-prod-name"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-prod-desc">Description</label>
              <input
                id="admin-prod-desc"
                required
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-prod-cat">Category</label>
              <input
                id="admin-prod-cat"
                required
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-prod-img">Image URL (optional)</label>
              <input
                id="admin-prod-img"
                value={prodImage}
                onChange={(e) => setProdImage(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="admin-prod-price">Price ($)</label>
                <input
                  id="admin-prod-price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="admin-prod-stock">Stock</label>
                <input
                  id="admin-prod-stock"
                  type="number"
                  min="0"
                  required
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                />
              </div>
            </div>
            <div className="hero-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? "Update Product" : "Create Product"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={resetProductForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="panel-card table-scroll">
            <h2>Active Catalog ({products.length})</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Stock</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>{product.stock}</td>
                    <td className="table-actions">
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => startEditProduct(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => deleteProduct(product.id)}
                      >
                        Archive
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "categories" && (
        <div className="admin-grid">
          <form className="panel-card" onSubmit={createCategory}>
            <h2>Add Category</h2>
            <div className="field">
              <label htmlFor="admin-cat-name">Category name</label>
              <input
                id="admin-cat-name"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-cat-desc">Description</label>
              <input
                id="admin-cat-desc"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Add Category
            </button>
          </form>

          <div className="panel-card table-scroll">
            <h2>Active Categories ({categories.length})</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Description</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.name}</td>
                    <td>{cat.description}</td>
                    <td>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => archiveCategory(cat.id)}
                      >
                        Archive
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "inventory" && (
        <div className="admin-grid">
          <div className="panel-card panel-wide table-scroll">
            <h2>Warehouse Inventory</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Available</th>
                  <th scope="col">Reserved</th>
                  <th scope="col">Alert</th>
                  <th scope="col">Update</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => {
                  const low = item.quantity <= item.lowStockThreshold;
                  return (
                    <tr key={item.id}>
                      <td>#{item.productId}</td>
                      <td>{item.productName}</td>
                      <td>
                        <input
                          aria-label={`Stock for ${item.productName}`}
                          type="number"
                          min="0"
                          value={stockDrafts[item.productId] ?? item.quantity}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [item.productId]: Number(e.target.value),
                            }))
                          }
                          className="inline-number"
                        />
                      </td>
                      <td>{item.reservedQuantity}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            low ? "badge-warn" : "badge-ok"
                          }`}
                        >
                          {low ? "LOW STOCK" : "HEALTHY"}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => saveStock(item.productId)}
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="panel-card panel-wide table-scroll">
            <h2>Inventory Audit Trail (Recent 50)</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Type</th>
                  <th scope="col">Delta</th>
                  <th scope="col">Resulting Qty</th>
                  <th scope="col">Reason</th>
                </tr>
              </thead>
              <tbody>
                {invHistory.map((h) => (
                  <tr key={h.id}>
                    <td>#{h.productId}</td>
                    <td>
                      <span className="status-badge">{h.changeType}</span>
                    </td>
                    <td>{h.deltaQuantity > 0 ? `+${h.deltaQuantity}` : h.deltaQuantity}</td>
                    <td>{h.resultingQuantity}</td>
                    <td>{h.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="panel-card table-scroll">
          <h2>All Customer Orders & Deliveries</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">User</th>
                <th scope="col">Total</th>
                <th scope="col">Status</th>
                <th scope="col">Delivery</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const del = deliveries.find((d) => d.orderId === order.id);
                return (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.userId}</td>
                    <td>${order.total.toFixed(2)}</td>
                    <td>
                      <select
                        aria-label={`Order ${order.id} status`}
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value)
                        }
                      >
                        {[
                          "PENDING",
                          "CONFIRMED",
                          "PROCESSING",
                          "SHIPPED",
                          "DELIVERED",
                          "CANCELLED",
                          "FAILED",
                        ].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      {del ? `${del.trackingNumber} · ${del.status}` : "Pending"}
                    </td>
                    <td>
                      {del && del.status !== "DELIVERED" && (
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => advanceDelivery(order.id)}
                        >
                          Advance Delivery
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "payments" && (
        <div className="panel-card table-scroll">
          <h2>Payment Ledger & Refunds</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Transaction ID</th>
                <th scope="col">Order</th>
                <th scope="col">Method</th>
                <th scope="col">Amount</th>
                <th scope="col">Status</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>{p.transactionId}</td>
                  <td>#{p.orderId}</td>
                  <td>{p.paymentMethod}</td>
                  <td>${p.amount.toFixed(2)}</td>
                  <td>
                    <span className="status-badge">{p.status}</span>
                  </td>
                  <td>
                    {(p.status === "SUCCESSFUL" || p.status === "PAID") && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => refundPayment(p.orderId)}
                      >
                        Issue Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "customers" && (
        <div className="panel-card table-scroll">
          <h2>Customer & Role Directory</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="status-badge">{u.role}</span>
                  </td>
                  <td>{u.active ? "ACTIVE" : "DISABLED"}</td>
                  <td>
                    {u.role !== "ADMIN" && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => toggleCustomerStatus(u)}
                      >
                        {u.active ? "Deactivate" : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "notifications" && (
        <div className="panel-card">
          <h2>Platform Kafka Notification Log</h2>
          {notifications.length === 0 ? (
            <p className="muted">No Kafka events recorded yet.</p>
          ) : (
            <ul className="review-list">
              {notifications.map((n) => (
                <li key={n.id} className="review-item">
                  <div className="review-meta">
                    <strong>{n.topic}</strong>
                    <span className="status-badge">{n.type}</span>
                  </div>
                  <p>{n.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "settings" && (
        <div className="panel-card">
          <h2>System Resilience & Gateway Settings</h2>
          <div className="settings-list">
            <div className="setting-row">
              <div>
                <strong>Resilience4j Circuit Breaker (`inventoryService`)</strong>
                <p className="muted">
                  Protects synchronous stock reservation between OrderService and
                  InventoryService (slidingWindowSize=5, failureRateThreshold=50%).
                </p>
              </div>
              <span className="status-badge">{cbState}</span>
            </div>
            <div className="setting-row">
              <div>
                <strong>Backend Pricing & Promo Policy</strong>
                <p className="muted">
                  Active promo code: <code>SAVE10</code> (10% off). Automatic 5%
                  tier discount applies on orders $150+.
                </p>
              </div>
              <span className="status-badge">ENABLED</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
