export type User = {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | string;
  active: boolean;
  phone?: string;
  address?: string;
};

export type Category = {
  id: number;
  name: string;
  description: string;
  active: boolean;
};

export type ProductImage = {
  id: number;
  imageUrl: string;
  displayOrder: number;
  primaryImage: boolean;
};

export type Product = {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  status: string;
  averageRating: number;
  reviewCount: number;
  imageUrl?: string;
  images?: ProductImage[];
};

export type PagedProductResponse = {
  items: Product[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type ProductReview = {
  id: number;
  productId: number;
  userId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type CartItem = {
  id: number;
  userId: string;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
};

export type CartSummary = {
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  total: number;
  itemCount: number;
};

export type WishlistItem = {
  id: number;
  userId: string;
  productId: number;
  productName: string;
  price: number;
  category: string;
};

export type OrderLine = {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
};

export type OrderRecord = {
  id: number;
  userId: string;
  status: string;
  subtotal: number;
  discount: number;
  total: number;
  shippingAddress?: string;
  itemsJson: string;
  createdAt: string;
};

export type PaymentTransaction = {
  id: number;
  orderId: number;
  userId: string;
  amount: number;
  paymentMethod: string;
  status: string;
  failureReason?: string;
  transactionId: string;
  createdAt: string;
};

export type DeliveryRecord = {
  id: number;
  orderId: number;
  userId: string;
  status: string;
  shippingAddress?: string;
  trackingNumber: string;
  createdAt: string;
  updatedAt?: string;
};

export type InventoryItem = {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
};

export type InventoryHistory = {
  id: number;
  productId: number;
  changeType: string;
  deltaQuantity: number;
  resultingQuantity: number;
  reason: string;
  createdAt: string;
};

export type NotificationRecord = {
  id: number;
  topic: string;
  type: string;
  userId: string;
  message: string;
  readFlag: boolean;
  receivedAt: string;
};

export type SalesAnalytics = {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  statusBreakdown: Record<string, number>;
};

export type AuthResult = {
  user: User;
  token: string;
};
