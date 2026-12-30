export type CategoryId =
  | 'smartphones-tablets'
  | 'computers-laptops'
  | 'gaming-accessories'
  | 'electronics'
  | 'fashion-clothing'
  | 'shoes'
  | 'watches'
  | 'home-living'
  | 'bags-accessories'
  | 'books-stationery'
  | 'toys-entertainment'
  | 'sports-outdoor';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  tagline: string;
  iconName: string;
  itemCountLabel: string;
}

export interface ProductColorVariant {
  name: string;
  hex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface SeedReview {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  dateLabel: string;
}

export interface ProductVisualConfig {
  type:
    | 'phone'
    | 'tablet'
    | 'laptop'
    | 'monitor'
    | 'controller'
    | 'keyboard'
    | 'headphones'
    | 'speaker'
    | 'panjabi'
    | 'jacket'
    | 'sneaker'
    | 'loafer'
    | 'watch'
    | 'smartband'
    | 'lamp'
    | 'coffee'
    | 'backpack'
    | 'wallet'
    | 'book'
    | 'pen'
    | 'drone'
    | 'lego'
    | 'cricket'
    | 'bottle';
  accent: string;
  secondary: string;
  bgTone: 'slate' | 'navy' | 'sand' | 'cool';
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  brand: string;
  categoryId: CategoryId;
  description: string;
  highlights: string[];
  price: number;
  originalPrice: number;
  stock: number;
  soldCount: number;
  rating: number;
  reviewCount: number;
  warranty: string;
  image?: string;
  gallery?: { label: string; image?: string; scale?: string; filter?: string; note: string }[];
  visual: ProductVisualConfig;
  colors: ProductColorVariant[];
  sizes: string[];
  sizeLabel: string;
  specs: ProductSpec[];
  tags: ('flash' | 'trending' | 'bestseller' | 'recommended' | 'offer')[];
  flashSoldPercent?: number;
  seedReviews: SeedReview[];
}

export interface CartItem {
  itemId: string;
  productId: string;
  title: string;
  brand: string;
  image?: string;
  visual?: ProductVisualConfig;
  price: number;
  originalPrice: number;
  color: string;
  size: string;
  variantLabel: string;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  title: string;
  brand: string;
  price: number;
  originalPrice: number;
  image?: string;
}

export type BD_Division =
  | 'Dhaka'
  | 'Chattogram'
  | 'Sylhet'
  | 'Rajshahi'
  | 'Khulna'
  | 'Barishal'
  | 'Rangpur'
  | 'Mymensingh';

export type DeliveryZone = 'Inside Dhaka' | 'Dhaka Suburbs' | 'Outside Dhaka';

export type PaymentMethod = 'Cash on Delivery' | 'bKash' | 'Nagad' | 'Rocket' | 'Card';

export type OrderStatus = 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  brand: string;
  variantLabel: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  phone: string;
  email: string;
  division: BD_Division;
  address: string;
  postalCode?: string;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  promoCode?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAtMs: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  division?: BD_Division;
  defaultAddress?: string;
  postalCode?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAtMs: number;
}

export type AppView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'order-success'
  | 'account';
