import React, {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./App.css";
import { apiRequest } from "./api";
import { AdminDashboard } from "./AdminDashboard";
import { ProductDetailDialog } from "./ProductDetailDialog";
import {
  AuthResult,
  CartItem,
  CartSummary,
  Category,
  DeliveryRecord,
  NotificationRecord,
  OrderLine,
  OrderRecord,
  PagedProductResponse,
  PaymentTransaction,
  Product,
  User,
  WishlistItem,
} from "./types";

const DELIVERY_STAGES = [
  "PREPARING",
  "DISPATCHED",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

const PROTECTED_PATHS = [
  "/home",
  "/products",
  "/cart",
  "/wishlist",
  "/orders",
  "/notifications",
  "/account",
  "/admin",
];

function parseOrderItems(itemsJson: string): OrderLine[] {
  try {
    return JSON.parse(itemsJson) as OrderLine[];
  } catch {
    return [];
  }
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);

  const [cartSummary, setCartSummary] = useState<CartSummary>({
    items: [],
    subtotal: 0,
    discount: 0,
    promoCode: null,
    total: 0,
    itemCount: 0,
  });
  const [promoInput, setPromoInput] = useState("");
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [deliveries, setDeliveries] = useState<Record<number, DeliveryRecord>>(
    {}
  );
  const [payments, setPayments] = useState<Record<number, PaymentTransaction>>(
    {}
  );
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [lastOrderReceipt, setLastOrderReceipt] = useState<{
    order: OrderRecord;
    payment: PaymentTransaction;
    delivery: DeliveryRecord | null;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("");

  const [shippingAddress, setShippingAddress] = useState(
    "221B Market Street, Suite 4B"
  );
  const [paymentMethod, setPaymentMethod] = useState("CARD");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cancelTargetOrder, setCancelTargetOrder] =
    useState<OrderRecord | null>(null);
  const cancelDialogRef = useRef<HTMLDialogElement>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileAddress, setProfileAddress] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const navigate = useCallback((nextPath: string) => {
    window.history.pushState(null, "", nextPath);
    setPath(nextPath);
    setPageError("");
    setNotice("");
  }, []);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "Northstar Commerce | Online Shopping Platform",
      "/login": "Sign In | Northstar Commerce",
      "/register": "Create Account | Northstar Commerce",
      "/home": "Home | Northstar Commerce",
      "/products": "Shop Catalog | Northstar Commerce",
      "/wishlist": "Wishlist | Northstar Commerce",
      "/cart": "Cart & Checkout | Northstar Commerce",
      "/orders": "Orders & Tracking | Northstar Commerce",
      "/notifications": "Notifications | Northstar Commerce",
      "/account": "Customer Profile | Northstar Commerce",
      "/admin": "Admin Console | Northstar Commerce",
    };
    document.title = titles[path] || "Northstar Commerce";
  }, [path]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setAuthLoading(false);
      return;
    }
    apiRequest<User>("/api/auth/me")
      .then((me) => {
        setUser(me);
        setProfileName(me.name);
        setProfilePhone(me.phone || "");
        setProfileAddress(me.address || "");
        if (me.address) setShippingAddress(me.address);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const isProtected = PROTECTED_PATHS.includes(path);
  useEffect(() => {
    if (!authLoading && isProtected && !user) {
      navigate("/login");
    }
  }, [authLoading, isProtected, navigate, user]);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("q", search);
      if (selectedCategory && selectedCategory !== "ALL") {
        params.set("category", selectedCategory);
      }
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (sortBy) params.set("sort", sortBy);
      params.set("page", String(page));
      params.set("size", "6");

      const [paged, catList] = await Promise.all([
        apiRequest<PagedProductResponse>(
          `/api/products/paged?${params.toString()}`
        ),
        apiRequest<Category[]>("/api/categories"),
      ]);
      setProducts(paged.items);
      setTotalPages(paged.totalPages);
      setTotalElements(paged.totalElements);
      setCategories(catList);
    } catch (error) {
      setPageError(
        `Catalog is unavailable: ${
          error instanceof Error ? error.message : "service error"
        }`
      );
    } finally {
      setCatalogLoading(false);
    }
  }, [maxPrice, minPrice, page, search, selectedCategory, sortBy]);

  useEffect(() => {
    if (["/", "/home", "/products", "/admin"].includes(path)) {
      loadCatalog();
    }
  }, [loadCatalog, path]);

  const loadUserCollections = useCallback(
    async (promoOverride?: string) => {
      if (!user) return;
      try {
        const promoQ =
          promoOverride !== undefined
            ? `&promoCode=${encodeURIComponent(promoOverride)}`
            : "";
        const [summaryData, wishlistData] = await Promise.all([
          apiRequest<CartSummary>(
            `/api/cart/summary?userId=${user.id}${promoQ}`
          ),
          apiRequest<WishlistItem[]>(`/api/wishlist?userId=${user.id}`),
        ]);
        setCartSummary(summaryData);
        setWishlist(wishlistData);
      } catch {
        // handled on active view
      }
    },
    [user]
  );

  useEffect(() => {
    loadUserCollections();
  }, [loadUserCollections]);

  const loadOrdersAndTracking = useCallback(async () => {
    if (!user) return;
    try {
      const [orderList, deliveryList, paymentList] = await Promise.all([
        apiRequest<OrderRecord[]>(`/api/orders?userId=${user.id}`),
        apiRequest<DeliveryRecord[]>(`/api/deliveries?userId=${user.id}`),
        apiRequest<PaymentTransaction[]>(`/api/payments?userId=${user.id}`),
      ]);
      setOrders(orderList);
      const delMap: Record<number, DeliveryRecord> = {};
      deliveryList.forEach((d) => {
        delMap[d.orderId] = d;
      });
      setDeliveries(delMap);
      const payMap: Record<number, PaymentTransaction> = {};
      paymentList.forEach((p) => {
        payMap[p.orderId] = p;
      });
      setPayments(payMap);
    } catch (error) {
      setPageError(
        `Unable to load orders: ${
          error instanceof Error ? error.message : "service error"
        }`
      );
    }
  }, [user]);

  useEffect(() => {
    if (user && path === "/orders") {
      loadOrdersAndTracking();
    }
  }, [loadOrdersAndTracking, path, user]);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const data = await apiRequest<NotificationRecord[]>(
        `/api/notifications/recent?userId=${user.id}`
      );
      setNotifications(data);
    } catch (error) {
      setPageError(
        `Notifications unavailable: ${
          error instanceof Error ? error.message : "service error"
        }`
      );
    }
  }, [user]);

  useEffect(() => {
    if (user && path === "/notifications") {
      loadNotifications();
    }
  }, [loadNotifications, path, user]);

  useEffect(() => {
    const dialog = cancelDialogRef.current;
    if (!dialog) return;
    if (cancelTargetOrder && !dialog.open && typeof dialog.showModal === "function") {
      dialog.showModal();
    } else if (!cancelTargetOrder && dialog.open) {
      dialog.close();
    }
  }, [cancelTargetOrder]);

  const wishlistProductIds = useMemo(
    () => new Set(wishlist.map((w) => w.productId)),
    [wishlist]
  );

  async function submitAuth(
    event: FormEvent<HTMLFormElement>,
    mode: "login" | "register"
  ) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const body =
      mode === "register"
        ? JSON.stringify({
            name: String(form.get("name") || "").trim(),
            email,
            password,
          })
        : JSON.stringify({ email, password });

    setBusy(true);
    setPageError("");
    try {
      const result = await apiRequest<AuthResult>(`/api/auth/${mode}`, {
        method: "POST",
        body,
      });
      localStorage.setItem("token", result.token);
      setUser(result.user);
      setProfileName(result.user.name);
      setProfilePhone(result.user.phone || "");
      setProfileAddress(result.user.address || "");
      if (result.user.address) setShippingAddress(result.user.address);
      navigate(result.user.role === "ADMIN" ? "/admin" : "/products");
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Authentication failed"
      );
    } finally {
      setBusy(false);
    }
  }

  async function addToCart(product: Product) {
    if (!user) {
      navigate("/login");
      return;
    }
    setBusy(true);
    setPageError("");
    try {
      await apiRequest<CartItem>("/api/cart", {
        method: "POST",
        body: JSON.stringify({
          userId: String(user.id),
          productId: product.id,
          quantity: 1,
        }),
      });
      await loadUserCollections();
      setNotice(`${product.name} added to your cart.`);
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not add this item"
      );
    } finally {
      setBusy(false);
    }
  }

  async function updateCartQty(item: CartItem, nextQty: number) {
    if (!user) return;
    setPageError("");
    try {
      if (nextQty <= 0) {
        await removeFromCart(item.id);
        return;
      }
      await apiRequest<CartItem>(`/api/cart/${item.id}?userId=${user.id}`, {
        method: "PUT",
        body: JSON.stringify({ quantity: nextQty }),
      });
      await loadUserCollections();
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not update quantity"
      );
    }
  }

  async function removeFromCart(itemId: number) {
    if (!user) return;
    setPageError("");
    try {
      await apiRequest<void>(`/api/cart/${itemId}?userId=${user.id}`, {
        method: "DELETE",
      });
      await loadUserCollections();
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not remove this item"
      );
    }
  }

  async function applyPromo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await loadUserCollections(promoInput.trim());
    setNotice(
      promoInput.trim()
        ? `Promo code ${promoInput.trim().toUpperCase()} checked.`
        : "Promo code cleared."
    );
  }

  async function toggleWishlist(product: Product) {
    if (!user) {
      navigate("/login");
      return;
    }
    setPageError("");
    try {
      if (wishlistProductIds.has(product.id)) {
        await apiRequest<void>(
          `/api/wishlist/product/${product.id}?userId=${user.id}`,
          { method: "DELETE" }
        );
        setWishlist((items) =>
          items.filter((item) => item.productId !== product.id)
        );
        setNotice(`${product.name} removed from wishlist.`);
      } else {
        const added = await apiRequest<WishlistItem>("/api/wishlist", {
          method: "POST",
          body: JSON.stringify({
            userId: String(user.id),
            productId: product.id,
            productName: product.name,
            price: product.price,
            category: product.category || "General",
          }),
        });
        setWishlist((items) => [added, ...items]);
        setNotice(`${product.name} saved to wishlist.`);
      }
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not update wishlist"
      );
    }
  }

  async function moveWishlistToCart(item: WishlistItem) {
    if (!user) return;
    setBusy(true);
    try {
      await apiRequest<CartItem>("/api/cart", {
        method: "POST",
        body: JSON.stringify({
          userId: String(user.id),
          productId: item.productId,
          quantity: 1,
        }),
      });
      await apiRequest<void>(`/api/wishlist/${item.id}?userId=${user.id}`, {
        method: "DELETE",
      });
      await loadUserCollections();
      setNotice(`${item.productName} moved to your cart.`);
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not move to cart"
      );
    } finally {
      setBusy(false);
    }
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || cartSummary.items.length === 0) return;
    setBusy(true);
    setPageError("");
    setNotice("");
    const idempotencyKey = `ord-${user.id}-${Date.now()}`;
    try {
      const order = await apiRequest<OrderRecord>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          userId: String(user.id),
          total: cartSummary.total,
          shippingAddress,
          promoCode: cartSummary.promoCode,
          idempotencyKey,
          items: cartSummary.items.map(
            ({ productId, productName, quantity, price }) => ({
              productId,
              productName,
              quantity,
              price,
            })
          ),
        }),
      });

      const payment = await apiRequest<PaymentTransaction>("/api/payments", {
        method: "POST",
        body: JSON.stringify({
          orderId: order.id,
          userId: String(user.id),
          amount: order.total,
          paymentMethod,
          idempotencyKey: `pay-${order.id}`,
          simulateFailure,
        }),
      });

      if (payment.status === "FAILED") {
        setLastOrderReceipt({ order, payment, delivery: null });
        setPageError(
          `Payment failed (${payment.transactionId}): ${
            payment.failureReason || "Gateway declined"
          }. Reserved stock is released.`
        );
        await loadCatalog();
        return;
      }

      const delivery = await apiRequest<DeliveryRecord>("/api/deliveries", {
        method: "POST",
        body: JSON.stringify({
          orderId: order.id,
          userId: String(user.id),
          shippingAddress,
        }),
      });

      await apiRequest<void>(`/api/cart?userId=${user.id}`, {
        method: "DELETE",
      });
      await loadUserCollections();
      await loadCatalog();
      setLastOrderReceipt({ order, payment, delivery });
      setNotice(
        `Order #${order.id} confirmed! Payment ${payment.transactionId} (${payment.status}). Tracking: ${delivery.trackingNumber}.`
      );
    } catch (error) {
      setPageError(
        `Checkout could not complete: ${
          error instanceof Error ? error.message : "service request failed"
        }`
      );
    } finally {
      setBusy(false);
    }
  }

  async function confirmCancelOrder() {
    if (!cancelTargetOrder) return;
    setBusy(true);
    setPageError("");
    try {
      await apiRequest<OrderRecord>(
        `/api/orders/${cancelTargetOrder.id}/cancel`,
        { method: "POST" }
      );
      setNotice(
        `Order #${cancelTargetOrder.id} cancelled and stock restored.`
      );
      setCancelTargetOrder(null);
      await loadOrdersAndTracking();
      await loadCatalog();
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not cancel order"
      );
    } finally {
      setBusy(false);
    }
  }

  async function advanceDelivery(orderId: number) {
    setPageError("");
    try {
      const updated = await apiRequest<DeliveryRecord>(
        `/api/deliveries/order/${orderId}/advance`,
        { method: "POST" }
      );
      setDeliveries((prev) => ({ ...prev, [orderId]: updated }));
      await loadOrdersAndTracking();
      setNotice(
        `Delivery ${updated.trackingNumber} updated to ${updated.status.replaceAll(
          "_",
          " "
        )}.`
      );
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not advance delivery"
      );
    }
  }

  async function markNotificationRead(id: number) {
    try {
      const updated = await apiRequest<NotificationRecord>(
        `/api/notifications/${id}/read`,
        { method: "PUT" }
      );
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? updated : n))
      );
    } catch {
      // ignore
    }
  }

  async function updateAccountProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    setPageError("");
    try {
      const updated = await apiRequest<User>("/api/users/me", {
        method: "PUT",
        body: JSON.stringify({
          name: profileName.trim(),
          phone: profilePhone.trim(),
          address: profileAddress.trim(),
        }),
      });
      setUser(updated);
      if (updated.address) setShippingAddress(updated.address);
      setNotice("Profile details updated.");
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not update profile"
      );
    } finally {
      setBusy(false);
    }
  }

  async function changeAccountPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setPageError("");
    try {
      await apiRequest<void>("/api/users/me/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setNotice("Password updated successfully.");
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : "Could not update password"
      );
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
    setCartSummary({
      items: [],
      subtotal: 0,
      discount: 0,
      promoCode: null,
      total: 0,
      itemCount: 0,
    });
    setWishlist([]);
    setOrders([]);
    setLastOrderReceipt(null);
    navigate("/");
  }

  if (authLoading || (isProtected && !user)) {
    return <main className="loading-screen">Loading Northstar Commerce...</main>;
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <header className="topbar">
        <button type="button" className="brand" onClick={() => navigate("/")}>
          NORTHSTAR<span>.</span>
        </button>

        <nav aria-label="Main navigation">
          <button
            type="button"
            className={path === "/" ? "nav-active" : ""}
            onClick={() => navigate("/")}
          >
            Home
          </button>
          <button
            type="button"
            className={
              path === "/products" || path === "/home" ? "nav-active" : ""
            }
            onClick={() => navigate(user ? "/products" : "/login")}
          >
            Catalog
          </button>
          {user && (
            <>
              <button
                type="button"
                className={path === "/wishlist" ? "nav-active" : ""}
                onClick={() => navigate("/wishlist")}
              >
                Wishlist ({wishlist.length})
              </button>
              <button
                type="button"
                className={path === "/cart" ? "nav-active" : ""}
                onClick={() => navigate("/cart")}
              >
                Cart ({cartSummary.itemCount})
              </button>
              <button
                type="button"
                className={path === "/orders" ? "nav-active" : ""}
                onClick={() => navigate("/orders")}
              >
                Orders
              </button>
              <button
                type="button"
                className={path === "/notifications" ? "nav-active" : ""}
                onClick={() => navigate("/notifications")}
              >
                Notifications
              </button>
              {user.role === "ADMIN" && (
                <button
                  type="button"
                  className={`admin-nav-btn ${
                    path === "/admin" ? "nav-active" : ""
                  }`}
                  onClick={() => navigate("/admin")}
                >
                  Admin Console
                </button>
              )}
            </>
          )}
        </nav>

        <div className="account-nav">
          {user ? (
            <>
              <button
                type="button"
                className="account-name"
                onClick={() => navigate("/account")}
              >
                {user.name} · <span className="role-tag">{user.role}</span>
              </button>
              <button
                type="button"
                className="btn btn-quiet"
                onClick={logout}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate("/register")}
              >
                Create Account
              </button>
            </>
          )}
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {pageError && (
          <div className="alert alert-error" role="alert">
            {pageError}
          </div>
        )}
        {notice && (
          <div className="alert alert-success" role="status">
            {notice}
          </div>
        )}

        {path === "/login" || path === "/register" ? (
          <section className="auth-card">
            <p className="eyebrow">
              {path === "/login" ? "SECURE ACCESS" : "JOIN NORTHSTAR COMMERCE"}
            </p>
            <h1>
              {path === "/login"
                ? "Sign in to your account"
                : "Create customer account"}
            </h1>
            <p className="muted">
              JWT-protected access across catalog, cart, checkout, and order
              tracking.
            </p>

            {path === "/login" && (
              <div className="demo-credentials">
                <span>Demo quick-fill:</span>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setLoginEmail("customer@goodgoods.local");
                    setLoginPassword("Customer@1234");
                  }}
                >
                  Customer
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setLoginEmail("admin@goodgoods.local");
                    setLoginPassword("Admin@1234");
                  }}
                >
                  Admin
                </button>
              </div>
            )}

            <form
              onSubmit={(event) =>
                submitAuth(event, path === "/login" ? "login" : "register")
              }
            >
              {path === "/register" && (
                <div className="field">
                  <label htmlFor="auth-name">Full name</label>
                  <input
                    id="auth-name"
                    name="name"
                    autoComplete="name"
                    required
                  />
                </div>
              )}
              <div className="field">
                <label htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={path === "/login" ? loginEmail : undefined}
                  onChange={
                    path === "/login"
                      ? (e) => setLoginEmail(e.target.value)
                      : undefined
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="auth-password">Password</label>
                <span id="password-hint" className="hint">
                  Minimum 8 characters required.
                </span>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  aria-describedby="password-hint"
                  autoComplete={
                    path === "/login" ? "current-password" : "new-password"
                  }
                  minLength={8}
                  required
                  value={path === "/login" ? loginPassword : undefined}
                  onChange={
                    path === "/login"
                      ? (e) => setLoginPassword(e.target.value)
                      : undefined
                  }
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-wide"
                disabled={busy}
              >
                {busy
                  ? "Authenticating..."
                  : path === "/login"
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </form>
            <p className="form-switch">
              {path === "/login" ? "New to Northstar?" : "Already registered?"}{" "}
              <button
                type="button"
                onClick={() =>
                  navigate(path === "/login" ? "/register" : "/login")
                }
              >
                {path === "/login" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </section>
        ) : path === "/wishlist" && user ? (
          <section className="content-section">
            <p className="eyebrow">SAVED FOR LATER</p>
            <h1>Your Wishlist</h1>
            {wishlist.length === 0 ? (
              <div className="empty-state">
                <p>No saved items yet.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate("/products")}
                >
                  Browse Catalog
                </button>
              </div>
            ) : (
              <div className="cart-list">
                {wishlist.map((item) => (
                  <article className="cart-row" key={item.id}>
                    <div className="product-monogram">
                      {item.productName.slice(0, 1)}
                    </div>
                    <div className="cart-description">
                      <strong>{item.productName}</strong>
                      <span>{item.category}</span>
                    </div>
                    <strong>${item.price.toFixed(2)}</strong>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-outline"
                        disabled={busy}
                        onClick={() => moveWishlistToCart(item)}
                      >
                        Move to Cart
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : path === "/cart" && user ? (
          <section className="content-section">
            <p className="eyebrow">CART & CHECKOUT</p>
            <h1>Shopping Cart</h1>

            {lastOrderReceipt && (
              <div className="panel-card receipt-card">
                <div className="order-header">
                  <div>
                    <p className="eyebrow">
                      {lastOrderReceipt.payment.status === "FAILED"
                        ? "PAYMENT RESULT · DECLINED"
                        : "ORDER CONFIRMATION"}
                    </p>
                    <h2>Order #{lastOrderReceipt.order.id}</h2>
                    <p className="muted">
                      Transaction: {lastOrderReceipt.payment.transactionId} (
                      {lastOrderReceipt.payment.paymentMethod} ·{" "}
                      {lastOrderReceipt.payment.status})
                      {lastOrderReceipt.delivery
                        ? ` · Tracking ${lastOrderReceipt.delivery.trackingNumber}`
                        : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigate("/orders")}
                  >
                    Track Order
                  </button>
                </div>
              </div>
            )}

            {cartSummary.items.length === 0 ? (
              <div className="empty-state">
                <p>Your shopping cart is empty.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate("/products")}
                >
                  Explore Catalog
                </button>
              </div>
            ) : (
              <div className="cart-layout">
                <div className="panel-card">
                  <div className="cart-list">
                    {cartSummary.items.map((item) => (
                      <article className="cart-row" key={item.id}>
                        <div className="product-monogram">
                          {item.productName.slice(0, 1)}
                        </div>
                        <div className="cart-description">
                          <strong>{item.productName}</strong>
                          <div className="qty-controls">
                            <button
                              type="button"
                              className="qty-btn"
                              aria-label={`Decrease quantity for ${item.productName}`}
                              onClick={() =>
                                updateCartQty(item, item.quantity - 1)
                              }
                            >
                              −
                            </button>
                            <span>Qty {item.quantity}</span>
                            <button
                              type="button"
                              className="qty-btn"
                              aria-label={`Increase quantity for ${item.productName}`}
                              onClick={() =>
                                updateCartQty(item, item.quantity + 1)
                              }
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <strong>
                          ${(item.price * item.quantity).toFixed(2)}
                        </strong>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => removeFromCart(item.id)}
                        >
                          Remove
                        </button>
                      </article>
                    ))}
                  </div>

                  <form className="promo-form" onSubmit={applyPromo}>
                    <div className="field filter-grow">
                      <label htmlFor="promo-code">
                        Promo code (try <code>SAVE10</code> for 10% off)
                      </label>
                      <input
                        id="promo-code"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="SAVE10"
                      />
                    </div>
                    <button type="submit" className="btn btn-outline">
                      Apply Promo
                    </button>
                  </form>
                </div>

                <form className="checkout-panel" onSubmit={checkout}>
                  <h2>Checkout Summary</h2>
                  <div className="summary-lines">
                    <div>
                      <span>Subtotal</span>
                      <span>${cartSummary.subtotal.toFixed(2)}</span>
                    </div>
                    <div>
                      <span>
                        Discount{" "}
                        {cartSummary.promoCode
                          ? `(${cartSummary.promoCode})`
                          : ""}
                      </span>
                      <span>-${cartSummary.discount.toFixed(2)}</span>
                    </div>
                    <div className="cart-total">
                      <span>Total</span>
                      <strong>${cartSummary.total.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="shipping-address">Shipping address</label>
                    <input
                      id="shipping-address"
                      name="shippingAddress"
                      autoComplete="street-address"
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                    />
                  </div>

                  <fieldset className="rating-fieldset">
                    <legend>Payment adapter (Sandbox)</legend>
                    <div className="rating-options">
                      {[
                        { value: "CARD", label: "Card" },
                        { value: "UPI", label: "UPI" },
                        { value: "NETBANKING", label: "NetBanking" },
                      ].map((opt) => (
                        <label key={opt.value} className="radio-inline">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={opt.value}
                            checked={paymentMethod === opt.value}
                            onChange={() => setPaymentMethod(opt.value)}
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                    <label className="checkbox-inline">
                      <input
                        type="checkbox"
                        checked={simulateFailure}
                        onChange={(e) => setSimulateFailure(e.target.checked)}
                      />
                      <span>Simulate payment failure (QA / Kafka test)</span>
                    </label>
                  </fieldset>

                  <p className="demo-note">
                    No card numbers or CVVs are stored. Backend validates stock,
                    reserves inventory via Resilience4j, and emits Kafka events.
                  </p>
                  <button
                    type="submit"
                    className="btn btn-primary btn-wide"
                    disabled={busy}
                  >
                    {busy
                      ? "Processing Order..."
                      : `Pay $${cartSummary.total.toFixed(2)} & Place Order`}
                  </button>
                </form>
              </div>
            )}
          </section>
        ) : path === "/orders" && user ? (
          <section className="content-section">
            <p className="eyebrow">ORDER HISTORY & SHIPMENT TRACKING</p>
            <h1>Your Orders</h1>
            {orders.length === 0 ? (
              <div className="empty-state">
                <p>You have not placed any orders yet.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate("/products")}
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="order-stack">
                {orders.map((order) => {
                  const delivery = deliveries[order.id];
                  const payment = payments[order.id];
                  const lines = parseOrderItems(order.itemsJson);
                  const currentStageIndex = delivery
                    ? DELIVERY_STAGES.indexOf(
                        delivery.status as (typeof DELIVERY_STAGES)[number]
                      )
                    : 0;
                  const canCancel = ["PENDING", "CONFIRMED", "PROCESSING"].includes(
                    order.status
                  );

                  return (
                    <article className="panel-card" key={order.id}>
                      <div className="order-header">
                        <div>
                          <h2>Order #{order.id}</h2>
                          <p className="muted">
                            {order.shippingAddress || "Standard Delivery"} ·{" "}
                            {payment
                              ? `${payment.paymentMethod} (${payment.transactionId} · ${payment.status})`
                              : order.status}
                          </p>
                        </div>
                        <div className="order-header-right">
                          <span className="status-badge">{order.status}</span>
                          <strong>${order.total.toFixed(2)}</strong>
                          {canCancel && (
                            <button
                              type="button"
                              className="btn btn-outline"
                              onClick={() => setCancelTargetOrder(order)}
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>

                      <ul className="order-items-list">
                        {lines.map((line, idx) => (
                          <li key={idx}>
                            <span>
                              {line.productName} × {line.quantity}
                            </span>
                            <span>
                              ${(line.price * line.quantity).toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {delivery && order.status !== "CANCELLED" && (
                        <div className="tracker-box">
                          <div className="tracker-meta">
                            <span>
                              Tracking:{" "}
                              <strong>{delivery.trackingNumber}</strong>
                            </span>
                            {delivery.status !== "DELIVERED" && (
                              <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => advanceDelivery(order.id)}
                              >
                                Advance Delivery Stage
                              </button>
                            )}
                          </div>
                          <ol
                            className="stage-stepper"
                            aria-label={`Delivery stages for order ${order.id}`}
                          >
                            {DELIVERY_STAGES.map((stage, idx) => {
                              const done = idx <= currentStageIndex;
                              return (
                                <li
                                  key={stage}
                                  className={
                                    done
                                      ? "stage-step stage-done"
                                      : "stage-step"
                                  }
                                  aria-current={
                                    idx === currentStageIndex
                                      ? "step"
                                      : undefined
                                  }
                                >
                                  <span className="stage-dot" />
                                  <span>{stage.replaceAll("_", " ")}</span>
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : path === "/notifications" && user ? (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">APACHE KAFKA PERSISTENT FEED</p>
                <h1>Notifications</h1>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={loadNotifications}
              >
                Refresh Feed
              </button>
            </div>
            {notifications.length === 0 ? (
              <div className="empty-state">
                No Kafka notifications yet. Place an order or update delivery
                stages to receive real-time alerts.
              </div>
            ) : (
              <ul className="review-list">
                {notifications.map((evt) => (
                  <li
                    key={evt.id}
                    className={`review-item ${
                      evt.readFlag ? "" : "notif-unread"
                    }`}
                  >
                    <div className="review-meta">
                      <strong>{evt.topic}</strong>
                      <div className="row-actions">
                        <span className="status-badge">{evt.type}</span>
                        {!evt.readFlag && (
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => markNotificationRead(evt.id)}
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </div>
                    <p>{evt.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : path === "/account" && user ? (
          <section className="content-section">
            <p className="eyebrow">CUSTOMER ACCOUNT</p>
            <h1>{user.name}</h1>
            <p className="muted">
              {user.email} · Role: <strong>{user.role}</strong>
            </p>
            <div className="admin-grid">
              <form className="panel-card" onSubmit={updateAccountProfile}>
                <h2>Profile Information</h2>
                <div className="field">
                  <label htmlFor="profile-name">Full name</label>
                  <input
                    id="profile-name"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="profile-phone">Phone</label>
                  <input
                    id="profile-phone"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="profile-address">Default address</label>
                  <input
                    id="profile-address"
                    value={profileAddress}
                    onChange={(e) => setProfileAddress(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={busy}
                >
                  Save Profile
                </button>
              </form>

              <form className="panel-card" onSubmit={changeAccountPassword}>
                <h2>Change Password</h2>
                <div className="field">
                  <label htmlFor="cur-pass">Current password</label>
                  <input
                    id="cur-pass"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="new-pass">New password (min 8 chars)</label>
                  <input
                    id="new-pass"
                    type="password"
                    minLength={8}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-outline"
                  disabled={busy}
                >
                  Update Password
                </button>
              </form>
            </div>
          </section>
        ) : path === "/admin" && user ? (
          user.role === "ADMIN" ? (
            <AdminDashboard
              products={products}
              categories={categories}
              onRefreshCatalog={loadCatalog}
              onNotice={setNotice}
              onError={setPageError}
            />
          ) : (
            <section className="content-section">
              <h1>Access Denied (403)</h1>
              <p className="muted">
                Administrator role is required to access Store Operations.
              </p>
            </section>
          )
        ) : (path === "/home" || path === "/products") && user ? (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">CURATED RETAIL CATALOG</p>
                <h1>Browse Products ({totalElements})</h1>
              </div>
              <div className="chip-row">
                <button
                  type="button"
                  className={`cat-pill ${
                    selectedCategory === "ALL" ? "cat-pill-active" : ""
                  }`}
                  onClick={() => {
                    setSelectedCategory("ALL");
                    setPage(0);
                  }}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`cat-pill ${
                      selectedCategory === cat.name ? "cat-pill-active" : ""
                    }`}
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setPage(0);
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <search>
              <form
                className="filter-bar"
                onSubmit={(event) => {
                  event.preventDefault();
                  setPage(0);
                  setSearch(searchText.trim());
                }}
              >
                <div className="field filter-grow">
                  <label htmlFor="catalog-search">Search products</label>
                  <input
                    id="catalog-search"
                    type="search"
                    placeholder="Search headphones, bags, ceramic..."
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                  />
                </div>
                <div className="field filter-price">
                  <label htmlFor="filter-min">Min $</label>
                  <input
                    id="filter-min"
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(0);
                    }}
                  />
                </div>
                <div className="field filter-price">
                  <label htmlFor="filter-max">Max $</label>
                  <input
                    id="filter-max"
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(0);
                    }}
                  />
                </div>
                <div className="field">
                  <label htmlFor="filter-sort">Sort by</label>
                  <select
                    id="filter-sort"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(0);
                    }}
                  >
                    <option value="">Featured</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="name">Name: A to Z</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
              </form>
            </search>

            {catalogLoading ? (
              <div className="product-grid" aria-label="Loading products">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="skeleton-card" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                No products matched your search or price filters.
              </div>
            ) : (
              <>
                <div className="product-grid">
                  {products.map((product) => {
                    const saved = wishlistProductIds.has(product.id);
                    return (
                      <article className="product-card" key={product.id}>
                        <div className="product-art">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="product-thumb"
                            />
                          ) : (
                            <span>{product.name.slice(0, 1)}</span>
                          )}
                        </div>
                        <div className="product-copy">
                          <div className="card-top-row">
                            <span className="product-category-label">
                              {product.category}
                            </span>
                            <span className="rating-mini">
                              ★ {(product.averageRating || 0).toFixed(1)}
                            </span>
                          </div>
                          <div className="product-title">
                            <h2>{product.name}</h2>
                            <strong>${product.price.toFixed(2)}</strong>
                          </div>
                          <p>{product.description}</p>
                          <div className="product-footer">
                            <span
                              className={
                                product.stock > 0 ? "in-stock" : "out-stock"
                              }
                            >
                              {product.stock > 0
                                ? `${product.stock} in stock`
                                : "Out of stock"}
                            </span>
                            <div className="card-actions">
                              <button
                                type="button"
                                className="text-button"
                                onClick={() => setSelectedProduct(product)}
                              >
                                Details
                              </button>
                              <button
                                type="button"
                                className="text-button"
                                aria-pressed={saved}
                                onClick={() => toggleWishlist(product)}
                              >
                                {saved ? "♥ Saved" : "♡ Save"}
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary"
                                disabled={busy || product.stock <= 0}
                                onClick={() => addToCart(product)}
                              >
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="pagination-bar" aria-label="Pagination">
                    <button
                      type="button"
                      className="btn btn-outline"
                      disabled={page === 0}
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                    >
                      Previous
                    </button>
                    <span>
                      Page {page + 1} of {totalPages}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline"
                      disabled={page + 1 >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        ) : path === "/" ? (
          <>
            <section className="hero">
              <div className="hero-copy">
                <p className="eyebrow">
                  ENTERPRISE MICROSERVICES COMMERCE PLATFORM
                </p>
                <h1>Modern retail, engineered end to end.</h1>
                <p className="hero-description">
                  Discover curated electronics, workspace lighting, and everyday
                  carry—backed by Spring Cloud Gateway, JWT RBAC, Resilience4j,
                  MySQL 8, and Apache Kafka.
                </p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigate(user ? "/products" : "/login")}
                  >
                    {user ? "Browse Catalog" : "Sign In & Shop"}{" "}
                    <span aria-hidden="true">→</span>
                  </button>
                  {!user && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => navigate("/register")}
                    >
                      Create Customer Account
                    </button>
                  )}
                </div>
              </div>
              <div className="hero-showcase">
                {products.slice(0, 4).map((p) => (
                  <article className="showcase-tile" key={p.id}>
                    {p.imageUrl && <img src={p.imageUrl} alt={p.name} />}
                    <div>
                      <span className="product-category-label">
                        {p.category}
                      </span>
                      <strong>{p.name}</strong>
                      <span>${p.price.toFixed(2)}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="content-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">SHOP BY CATEGORY</p>
                  <h2>Featured Collections</h2>
                </div>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate(user ? "/products" : "/login")}
                >
                  View Full Catalog
                </button>
              </div>
              <div className="cat-grid">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className="cat-card"
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setPage(0);
                      navigate(user ? "/products" : "/login");
                    }}
                  >
                    <strong>{cat.name}</strong>
                    <span>{cat.description}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          <section className="empty-state">
            <h1>Page not found</h1>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/")}
            >
              Back to Home
            </button>
          </section>
        )}
      </main>

      <ProductDetailDialog
        product={selectedProduct}
        user={user}
        inWishlist={
          selectedProduct ? wishlistProductIds.has(selectedProduct.id) : false
        }
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        onToggleWishlist={toggleWishlist}
      />

      <dialog
        ref={cancelDialogRef}
        className="confirm-dialog"
        aria-labelledby="cancel-order-title"
        onClose={() => setCancelTargetOrder(null)}
      >
        {cancelTargetOrder && (
          <div className="detail-dialog-inner">
            <h1 id="cancel-order-title">
              Cancel Order #{cancelTargetOrder.id}?
            </h1>
            <p className="muted">
              This will mark the order as CANCELLED and release reserved
              inventory back to stock.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setCancelTargetOrder(null)}
              >
                Keep Order
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={confirmCancelOrder}
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        )}
      </dialog>

      <footer className="site-footer">
        <span>NORTHSTAR COMMERCE.</span>
        <span>
          Spring Boot 3 · Spring Cloud Gateway · Eureka · Resilience4j · Kafka ·
          MySQL 8
        </span>
      </footer>
    </div>
  );
}

export default App;
