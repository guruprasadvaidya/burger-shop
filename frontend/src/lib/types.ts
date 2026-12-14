// Exact shapes returned by the backend (source: docs/api-contract.md).
// Raw DB rows are snake_case; the GET /cart summary is camelCase. Money is always a STRING like "99" or "13.85".

export type Role = "CUSTOMER" | "ADMIN";

// /auth/me returns id, name, email, role. Signup/login also include phone and created_at.
export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  created_at?: string;
};

export type Pagination = {
  currentPage: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  pagination: Pagination;
};

// ---------- Menu ----------
export type Category = {
  id: number;
  name: string;
  sort_order: number;
};

export type MenuItem = {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price: string;
  image_url: string | null;
  is_veg: boolean;
  is_available: boolean;
  is_featured: boolean;
  created_at: string;
};

// GET /menu/items includes the category row.
export type MenuItemWithCategory = MenuItem & { categories: Category };

// ---------- Cart (camelCase summary) ----------
export type CartItem = {
  id: number; // cart item id -> use this for PATCH/DELETE /cart/items/:itemId
  menuItemId: number;
  name: string;
  price: string;
  image: string | null;
  quantity: number;
  lineTotal: string;
};

export type Cart = {
  items: CartItem[];
  subtotal: string;
  deliveryFee: string;
  tax: string;
  total: string;
};

// ---------- Addresses ----------
export type Address = {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  line1: string;
  landmark: string | null;
  city: string;
  pincode: string;
  is_default: boolean;
  created_at: string;
};

// Request body for POST /addresses and inline checkout address (camelCase).
export type AddressInput = {
  fullName: string;
  phone: string;
  line1: string;
  landmark?: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
};

// ---------- Orders ----------
export type OrderStatus = "PLACED" | "PREPARING" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";

// Stored as JSON on the order; camelCase inside.
export type AddressSnapshot = {
  fullName: string;
  phone: string;
  line1: string;
  landmark: string | null;
  city: string;
  pincode: string;
};

export type Order = {
  id: number;
  order_number: string;
  user_id: number;
  address_snapshot: AddressSnapshot;
  subtotal: string;
  delivery_fee: string;
  tax: string;
  total: string;
  payment_method: "COD";
  status: OrderStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: number;
  order_id: number;
  menu_item_id: number | null;
  name_snapshot: string;
  price_snapshot: string;
  quantity: number;
  line_total: string;
};

export type StatusHistory = {
  id: number;
  order_id: number;
  status: OrderStatus;
  changed_by: number | null;
  changed_at: string;
};

// GET /orders (list): no items, just a count of item rows.
export type OrderListItem = Order & { _count: { order_items: number } };

// POST /orders, GET /orders/:id, PATCH /orders/:id/cancel
export type OrderDetail = Order & {
  order_items: OrderItem[];
  order_status_history: StatusHistory[];
};

// ---------- Admin ----------
export type AdminOrderListItem = Order & {
  users: { name: string; phone: string };
  order_items: Pick<OrderItem, "name_snapshot" | "quantity" | "price_snapshot" | "line_total">[];
};

export type AdminOrderDetail = Order & {
  users: { name: string; email: string; phone: string };
  order_items: OrderItem[];
  order_status_history: (StatusHistory & { users: { name: string } | null })[];
};

// Request body for POST / PUT /admin/menu/items (all keys required).
export type MenuItemInput = {
  name: string;
  description: string | null;
  price: number;
  categoryId: number;
  imageUrl: string | null;
  isVeg: boolean;
};
