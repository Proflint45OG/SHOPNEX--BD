import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  sanitizeId,
  testConnection,
} from './firebase';
import {
  BD_Division,
  CartItem,
  DeliveryZone,
  OrderItemSnapshot,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  Product,
  UserProfile,
  WishlistItem,
} from '../types';
import { buildVariantKey, generateOrderNumber } from './format';
import { getProductById } from '../data/catalog';

const LS_CART = 'shopnex_bd_cart_v1';
const LS_WISHLIST = 'shopnex_bd_wishlist_v1';
const LS_RECENT = 'shopnex_bd_recent_v1';
const LS_THEME = 'shopnex_bd_theme_v1';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

export interface PlaceOrderInput {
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
  notes?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
}

interface StoreContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<User | null>;
  logOut: () => Promise<void>;
  saveProfile: (updates: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'division' | 'defaultAddress' | 'postalCode'>>) => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, color: string, size: string, quantity?: number, openDrawer?: boolean) => Promise<void>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  wishlist: WishlistItem[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;

  recentlyViewedIds: string[];
  recordRecentlyViewed: (productId: string) => Promise<void>;

  orders: OrderRecord[];
  allOrdersAdmin: OrderRecord[];
  ordersLoading: boolean;
  loadUserOrders: () => Promise<void>;
  loadAdminOrders: () => Promise<void>;
  placeOrder: (input: PlaceOrderInput) => Promise<OrderRecord>;
  cancelOrder: (orderId: string) => Promise<void>;
  updateOrderStatusAdmin: (orderId: string, status: OrderStatus) => Promise<void>;

  subscribeNewsletter: (email: string) => Promise<void>;

  toasts: ToastMessage[];
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: number) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = readLS<string | null>(LS_THEME, null);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readLS<CartItem[]>(LS_CART, []));
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => readLS<WishlistItem[]>(LS_WISHLIST, []));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readLS<string[]>(LS_RECENT, ['apex-titanium-16-pro', 'studio-anc-headphones-xm6'])
  );

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [allOrdersAdmin, setAllOrdersAdmin] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastSeq = useRef(1);

  const isAdmin = useMemo(
    () => Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL),
    [user]
  );

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = toastSeq.current++;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    writeLS(LS_THEME, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    testConnection();
  }, []);

  const loadUserOrders = useCallback(async (uidOverride?: string) => {
    const uid = uidOverride || auth.currentUser?.uid;
    if (!uid) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    const path = 'orders';
    try {
      const q = query(
        collection(db, path),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const mapped: OrderRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          orderNumber: data.orderNumber,
          userId: data.userId,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email,
          division: data.division,
          address: data.address,
          postalCode: data.postalCode,
          deliveryZone: data.deliveryZone,
          paymentMethod: data.paymentMethod,
          paymentRef: data.paymentRef,
          promoCode: data.promoCode,
          items: data.items || [],
          subtotal: data.subtotal,
          discount: data.discount,
          shippingFee: data.shippingFee,
          total: data.total,
          status: data.status,
          notes: data.notes,
          createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
        };
      });
      setOrders(mapped);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const loadAdminOrders = useCallback(async () => {
    if (!auth.currentUser || !auth.currentUser.emailVerified || auth.currentUser.email !== ADMIN_EMAIL) {
      return;
    }
    setOrdersLoading(true);
    const path = 'orders';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
      const snap = await getDocs(q);
      setAllOrdersAdmin(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            orderNumber: data.orderNumber,
            userId: data.userId,
            customerName: data.customerName,
            phone: data.phone,
            email: data.email,
            division: data.division,
            address: data.address,
            postalCode: data.postalCode,
            deliveryZone: data.deliveryZone,
            paymentMethod: data.paymentMethod,
            paymentRef: data.paymentRef,
            promoCode: data.promoCode,
            items: data.items || [],
            subtotal: data.subtotal,
            discount: data.discount,
            shippingFee: data.shippingFee,
            total: data.total,
            status: data.status,
            notes: data.notes,
            createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
          };
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  // Sync user data from Firestore when authenticated
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);

      if (!fbUser) {
        setProfile(null);
        setOrders([]);
        setAllOrdersAdmin([]);
        return;
      }

      const uid = fbUser.uid;
      try {
        // 1. Load or create user profile
        const profileRef = doc(db, 'users', uid);
        const profileSnap = await getDoc(profileRef);
        if (profileSnap.exists()) {
          const d = profileSnap.data();
          setProfile({
            uid: d.uid,
            displayName: d.displayName,
            email: d.email,
            phone: d.phone,
            division: d.division,
            defaultAddress: d.defaultAddress,
            postalCode: d.postalCode,
          });
        } else if (fbUser.emailVerified) {
          const initial: UserProfile = {
            uid,
            displayName: (fbUser.displayName || 'SHOPNEX Customer').slice(0, 100),
            email: (fbUser.email || '').slice(0, 150),
            division: 'Dhaka',
          };
          await setDoc(profileRef, {
            ...initial,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(initial);
        }

        // 2. Load & merge cart items
        const cartCol = collection(db, 'users', uid, 'cartItems');
        const cartSnap = await getDocs(
          query(cartCol, where('ownerId', '==', uid), limit(40))
        );
        const remoteCart: CartItem[] = cartSnap.docs.map((d) => {
          const data = d.data();
          const prod = getProductById(data.productId);
          return {
            itemId: d.id,
            productId: data.productId,
            title: data.title,
            brand: data.brand,
            image: data.image || prod?.image,
            visual: prod?.visual,
            price: data.price,
            originalPrice: data.originalPrice,
            color: data.color || '',
            size: data.size || '',
            variantLabel: data.variantLabel || '',
            quantity: data.quantity,
          };
        });

        const guestCart = readLS<CartItem[]>(LS_CART, []);
        if (fbUser.emailVerified && guestCart.length > 0) {
          const mergedMap = new Map<string, CartItem>();
          remoteCart.forEach((item) => mergedMap.set(item.itemId, item));
          for (const g of guestCart) {
            const existingItem = mergedMap.get(g.itemId);
            if (!existingItem) {
              mergedMap.set(g.itemId, g);
              const ref = doc(db, 'users', uid, 'cartItems', g.itemId);
              await setDoc(ref, {
                ownerId: uid,
                productId: g.productId,
                title: g.title.slice(0, 180),
                brand: g.brand.slice(0, 80),
                ...(g.image ? { image: g.image.slice(0, 300) } : {}),
                price: g.price,
                originalPrice: Math.max(g.originalPrice, g.price),
                variantLabel: g.variantLabel.slice(0, 100),
                color: g.color.slice(0, 40),
                size: g.size.slice(0, 40),
                quantity: Math.min(20, Math.max(1, g.quantity)),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
          }
          const finalCart = Array.from(mergedMap.values());
          setCart(finalCart);
          writeLS(LS_CART, finalCart);
        } else {
          setCart(remoteCart);
          writeLS(LS_CART, remoteCart);
        }

        // 3. Load wishlist
        const wishCol = collection(db, 'users', uid, 'wishlist');
        const wishSnap = await getDocs(
          query(wishCol, where('ownerId', '==', uid), limit(50))
        );
        const remoteWish: WishlistItem[] = wishSnap.docs.map((d) => {
          const data = d.data();
          return {
            productId: data.productId,
            title: data.title,
            brand: data.brand,
            price: data.price,
            originalPrice: data.originalPrice,
            image: data.image,
          };
        });
        setWishlist(remoteWish);
        writeLS(LS_WISHLIST, remoteWish);

        // 4. Load recently viewed
        const recCol = collection(db, 'users', uid, 'recentlyViewed');
        const recSnap = await getDocs(
          query(recCol, where('ownerId', '==', uid), orderBy('viewedAt', 'desc'), limit(8))
        );
        if (!recSnap.empty) {
          const ids = recSnap.docs.map((d) => d.data().productId as string);
          setRecentlyViewedIds(ids);
          writeLS(LS_RECENT, ids);
        }

        // 5. Load user orders
        await loadUserOrders(uid);
      } catch (err) {
        console.error('Auth sync error:', err);
      }
    });
    return unsub;
  }, [loadUserOrders]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(`Welcome back, ${cred.user.displayName || 'Shopper'}`, 'success');
      return cred.user;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled';
      if (!msg.includes('popup-closed')) {
        showToast('Unable to sign in with Google. Please try again.', 'error');
      }
      return null;
    }
  }, [showToast]);

  const logOut = useCallback(async () => {
    await signOut(auth);
    setOrders([]);
    setAllOrdersAdmin([]);
    showToast('Signed out of SHOPNEX BD', 'info');
  }, [showToast]);

  const saveProfile = useCallback(
    async (
      updates: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'division' | 'defaultAddress' | 'postalCode'>>
    ) => {
      if (!user) throw new Error('Sign in required');
      const path = `users/${user.uid}`;
      try {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        const payload = {
          displayName: (updates.displayName ?? profile?.displayName ?? user.displayName ?? 'Customer').trim().slice(0, 100),
          ...(updates.phone !== undefined ? { phone: updates.phone.trim().slice(0, 24) } : {}),
          ...(updates.division !== undefined ? { division: updates.division } : {}),
          ...(updates.defaultAddress !== undefined
            ? { defaultAddress: updates.defaultAddress.trim().slice(0, 300) }
            : {}),
          ...(updates.postalCode !== undefined ? { postalCode: updates.postalCode.trim().slice(0, 16) } : {}),
          updatedAt: serverTimestamp(),
        };
        if (snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, {
            uid: user.uid,
            email: (user.email || '').slice(0, 150),
            ...payload,
            createdAt: serverTimestamp(),
          });
        }
        setProfile((prev) => ({
          uid: user.uid,
          email: prev?.email ?? user.email ?? '',
          displayName: payload.displayName,
          phone: updates.phone ?? prev?.phone,
          division: updates.division ?? prev?.division,
          defaultAddress: updates.defaultAddress ?? prev?.defaultAddress,
          postalCode: updates.postalCode ?? prev?.postalCode,
        }));
        showToast('Account profile saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user, profile, showToast]
  );

  const addToCart = useCallback(
    async (product: Product, color: string, size: string, quantity = 1, openDrawer = true) => {
      const itemId = buildVariantKey(product.id, color, size);
      const variantLabel = [color, size].filter(Boolean).join(' · ').slice(0, 100);
      const existingItem = cart.find((c) => c.itemId === itemId);
      const nextQty = Math.min(20, (existingItem?.quantity ?? 0) + quantity);

      const newItem: CartItem = {
        itemId,
        productId: product.id,
        title: product.title,
        brand: product.brand,
        image: product.image,
        visual: product.visual,
        price: product.price,
        originalPrice: Math.max(product.originalPrice, product.price),
        color,
        size,
        variantLabel,
        quantity: nextQty,
      };

      const updatedCart = existingItem
        ? cart.map((c) => (c.itemId === itemId ? newItem : c))
        : [...cart, newItem];

      setCart(updatedCart);
      writeLS(LS_CART, updatedCart);
      if (openDrawer) setCartDrawerOpen(true);
      showToast(`Added ${product.title} to cart`, 'success');

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/cartItems/${itemId}`;
        try {
          const ref = doc(db, 'users', user.uid, 'cartItems', itemId);
          if (existingItem) {
            await updateDoc(ref, {
              quantity: nextQty,
              variantLabel,
              color: color.slice(0, 40),
              size: size.slice(0, 40),
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              ownerId: user.uid,
              productId: product.id,
              title: product.title.slice(0, 180),
              brand: product.brand.slice(0, 80),
              ...(product.image ? { image: product.image.slice(0, 300) } : {}),
              price: product.price,
              originalPrice: Math.max(product.originalPrice, product.price),
              variantLabel,
              color: color.slice(0, 40),
              size: size.slice(0, 40),
              quantity: nextQty,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }
    },
    [cart, user, showToast]
  );

  const updateCartQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      const clamped = Math.min(20, Math.max(1, quantity));
      const updated = cart.map((c) => (c.itemId === itemId ? { ...c, quantity: clamped } : c));
      setCart(updated);
      writeLS(LS_CART, updated);

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/cartItems/${itemId}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'cartItems', itemId), {
            quantity: clamped,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [cart, user]
  );

  const removeFromCart = useCallback(
    async (itemId: string) => {
      const updated = cart.filter((c) => c.itemId !== itemId);
      setCart(updated);
      writeLS(LS_CART, updated);
      showToast('Item removed from cart', 'info');

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/cartItems/${itemId}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'cartItems', itemId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    },
    [cart, user, showToast]
  );

  const clearCart = useCallback(async () => {
    const previous = cart;
    setCart([]);
    writeLS(LS_CART, []);

    if (user && user.emailVerified && previous.length > 0) {
      try {
        const batch = writeBatch(db);
        previous.forEach((item) => {
          batch.delete(doc(db, 'users', user.uid, 'cartItems', item.itemId));
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/cartItems`);
      }
    }
  }, [cart, user]);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.some((w) => w.productId === productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const exists = wishlist.some((w) => w.productId === product.id);
      let next: WishlistItem[];
      if (exists) {
        next = wishlist.filter((w) => w.productId !== product.id);
        showToast('Removed from wishlist', 'info');
      } else {
        next = [
          {
            productId: product.id,
            title: product.title,
            brand: product.brand,
            price: product.price,
            originalPrice: Math.max(product.originalPrice, product.price),
            image: product.image,
          },
          ...wishlist,
        ];
        showToast('Saved to wishlist', 'success');
      }
      setWishlist(next);
      writeLS(LS_WISHLIST, next);

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/wishlist/${product.id}`;
        try {
          const ref = doc(db, 'users', user.uid, 'wishlist', product.id);
          if (exists) {
            await deleteDoc(ref);
          } else {
            await setDoc(ref, {
              ownerId: user.uid,
              productId: product.id,
              title: product.title.slice(0, 180),
              brand: product.brand.slice(0, 80),
              price: product.price,
              originalPrice: Math.max(product.originalPrice, product.price),
              ...(product.image ? { image: product.image.slice(0, 300) } : {}),
              createdAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }
    },
    [wishlist, user, showToast]
  );

  const recordRecentlyViewed = useCallback(
    async (productId: string) => {
      setRecentlyViewedIds((prev) => {
        const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
        writeLS(LS_RECENT, next);
        return next;
      });

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/recentlyViewed/${productId}`;
        try {
          const ref = doc(db, 'users', user.uid, 'recentlyViewed', productId);
          await setDoc(ref, {
            ownerId: user.uid,
            productId,
            viewedAt: serverTimestamp(),
          });
        } catch (error) {
          console.error('Recently viewed sync skipped:', error);
        }
      }
    },
    [user]
  );

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<OrderRecord> => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with Google to complete your order.');
      }
      const orderNumber = generateOrderNumber();
      const orderId = sanitizeId(`ord_${orderNumber}`);
      const snapshots: OrderItemSnapshot[] = input.items.slice(0, 30).map((it) => ({
        productId: it.productId,
        title: it.title.slice(0, 180),
        brand: it.brand.slice(0, 80),
        variantLabel: it.variantLabel.slice(0, 100),
        price: it.price,
        quantity: it.quantity,
        image: (it.image || '').slice(0, 300),
      }));

      const path = `orders/${orderId}`;
      try {
        const ref = doc(db, 'orders', orderId);
        await setDoc(ref, {
          orderNumber,
          userId: user.uid,
          customerName: input.customerName.trim().slice(0, 100),
          phone: input.phone.trim().slice(0, 24),
          email: input.email.trim().slice(0, 150),
          division: input.division,
          address: input.address.trim().slice(0, 300),
          ...(input.postalCode ? { postalCode: input.postalCode.trim().slice(0, 16) } : {}),
          deliveryZone: input.deliveryZone,
          paymentMethod: input.paymentMethod,
          ...(input.paymentRef ? { paymentRef: input.paymentRef.trim().slice(0, 80) } : {}),
          ...(input.promoCode ? { promoCode: input.promoCode.trim().slice(0, 40) } : {}),
          ...(input.notes ? { notes: input.notes.trim().slice(0, 300) } : {}),
          items: snapshots,
          subtotal: input.subtotal,
          discount: input.discount,
          shippingFee: input.shippingFee,
          total: input.total,
          status: 'Confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const record: OrderRecord = {
          id: orderId,
          orderNumber,
          userId: user.uid,
          customerName: input.customerName.trim(),
          phone: input.phone.trim(),
          email: input.email.trim(),
          division: input.division,
          address: input.address.trim(),
          postalCode: input.postalCode?.trim(),
          deliveryZone: input.deliveryZone,
          paymentMethod: input.paymentMethod,
          paymentRef: input.paymentRef?.trim(),
          promoCode: input.promoCode?.trim(),
          items: snapshots,
          subtotal: input.subtotal,
          discount: input.discount,
          shippingFee: input.shippingFee,
          total: input.total,
          status: 'Confirmed',
          notes: input.notes?.trim(),
          createdAtMs: Date.now(),
        };

        setOrders((prev) => [record, ...prev]);
        showToast(`Order ${orderNumber} confirmed!`, 'success');
        return record;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user, showToast]
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      if (!user) return;
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'Cancelled',
          updatedAt: serverTimestamp(),
        });
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: 'Cancelled' } : o))
        );
        showToast('Order cancelled.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, showToast]
  );

  const updateOrderStatusAdmin = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (!isAdmin) return;
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status,
          updatedAt: serverTimestamp(),
        });
        setAllOrdersAdmin((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o))
        );
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o))
        );
        showToast(`Order status updated to ${status}`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, showToast]
  );

  const subscribeNewsletter = useCallback(
    async (email: string) => {
      const normalized = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        throw new Error('Please enter a valid email address.');
      }
      const subId = sanitizeId(normalized);
      const path = `newsletter/${subId}`;
      try {
        await setDoc(doc(db, 'newsletter', subId), {
          email: normalized.slice(0, 150),
          createdAt: serverTimestamp(),
        });
        showToast('Subscribed to SHOPNEX BD insider deals!', 'success');
      } catch (error: unknown) {
        // Already exists returns permission-denied because update is false
        if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
          showToast('You are already subscribed to our newsletter.', 'info');
          return;
        }
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [showToast]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    theme,
    toggleTheme,
    authReady,
    user,
    profile,
    isAdmin,
    signInWithGoogle,
    logOut,
    saveProfile,
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    wishlist,
    isWishlisted,
    toggleWishlist,
    recentlyViewedIds,
    recordRecentlyViewed,
    orders,
    allOrdersAdmin,
    ordersLoading,
    loadUserOrders,
    loadAdminOrders,
    placeOrder,
    cancelOrder,
    updateOrderStatusAdmin,
    subscribeNewsletter,
    toasts,
    showToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
