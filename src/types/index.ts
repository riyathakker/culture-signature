type Role = "ADMIN" | "USER";

export type FilterIndexItem = { categoryId: string; price: number; discount: number; stock: number };

export type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED";

type CategoryStatus = "ACTIVE" | "ARCHIVED";

type DiscountStatus = "ACTIVE" | "EXPIRED" | "SCHEDULED";

type DiscountType = "PERCENTAGE" | "FIXED";

export interface User {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  mobileNo: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  isDeleted?: boolean;
}

export interface Category {
  id: string;
  name: string;
  image?: string | null;
  description?: string | null;
  status?: CategoryStatus;
  isArchived?: boolean;
  createdAt?: string | Date;
  isDeleted?: boolean;
  products?: Product[];
  _count?: {
    products?: number;
  };
}

export interface ProductDetailFields {
  material?: string | null;
  size?: string | null;
  weight?: string | null;
  care?: string | null;
}

export interface Product extends ProductDetailFields {
  id: string;
  name: string;
  description: string | null;
  price: number;
  discount: number;
  stock: number;
  images: string[];
  categoryId: string;
  isFeatured: boolean;
  isLimitedDrop?: boolean;
  rating?: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  isDeleted: boolean;
  category: Category;
  reviews: any;
  colors?: ColorVariant[] | null;
}

export interface ColorVariant {
  name: string;
  hex: string;
  hex2?: string | null;
  images: string[];
  stock?: number | null;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  stock: number;
  /** Selected color variant name ("" for products without color variants). */
  color?: string;
  /** Selected color hex, for display. */
  colorHex?: string;
  userId?: string;
  productId?: string;
  product?: Product;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  createdAt?: string | Date;
  isDeleted?: boolean;
  product?: Product;
}

export interface Order {
  id: string;
  userId: string | null;
  totalPrice: number;
  discountAmount: number;
  promoCode: string | null;
  customerName: string | null;
  street: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  country: string;
  phone: string | null;
  status: OrderStatus;
  shippedAt?: string | Date | null;
  deliveredAt?: string | Date | null;
  notReceivedAt?: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  isDeleted: boolean;
  user?: User | null;
  items?: OrderItem[];
}

export type DeliveryAnswer = Pick<Order, "status" | "deliveredAt" | "notReceivedAt">;

export type DamageReportStatus = "OPEN" | "APPROVED" | "REJECTED";

export interface DamageReportSummary {
  id: string;
  orderId: string;
  productId: string;
  status: DamageReportStatus;
  createdAt: string;
}

export interface DamageUploadTicket {
  url: string;
  publicId: string;
  fields: Record<string, string>;
}

export interface AdminDamageReport extends DamageReportSummary {
  description: string;
  images: string[];
  flags: string[];
  user: { name: string | null; email: string | null; mobileNo: string | null };
  product: { name: string };
  order: { deliveredAt: string | null };
}

export interface Discount {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  usageLimit: number | null;
  usedCount: number;
  status: DiscountStatus;
  expiryDate: string | Date | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  isDeleted?: boolean;
}

export type ExhibitionStatus = "UPCOMING" | "ONGOING" | "PAST";

export interface Exhibition {
  id: string;
  title: string;
  description: string | null;
  images: string[];
  location: string | null;
  city: string | null;
  date: string | Date;
  endDate: string | Date | null;
  startTime: string | null;
  endTime: string | null;
  status: ExhibitionStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
  isDeleted: boolean;
}

export interface AdminOverview {
  revenue: number;
  revenueTrend: number;
  activeOrders: number;
  ordersTrend: number;
  customers: number;
  customersTrend: number;
  recentOrders: Order[];
  lowStockProducts: Product[];
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}
