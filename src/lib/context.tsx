"use client";

import { createContext, useContext, useReducer, useState, useCallback, useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter as useNextRouter, usePathname, useSearchParams } from "next/navigation";
import { toast } from "@/lib/toast";

// ── Product Interface ──────────────────────────────────────────────────────────

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  categoryName?: string;
  images: string[];
  stock: number;
  deliveryDays: string;
  isPersonalizable: boolean;
  isPopular: boolean;
  isActive: boolean;
  tags: string[];
  allowPhoto: boolean;
  colors: string[];
  occasions: string[];
  recipients: string[];
  rating?: { average: number; count: number };
}

// ── Router ────────────────────────────────────────────────────────────────────

export type PageName =
  | "home"
  | "catalogue"
  | "product"
  | "cart"
  | "checkout"
  | "confirmation"
  | "account"
  | "my-orders"
  | "about"
  | "contact"
  | "track-order"
  | "other";

interface RouterState {
  page: PageName;
  params: Record<string, string>;
}

interface RouterContextValue extends RouterState {
  navigate: (page: PageName, params?: Record<string, string>) => void;
  isNavigating: boolean;
  setIsNavigating: (isNavigating: boolean) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

// ── Cart ──────────────────────────────────────────────────────────────────────

export interface CartOptions {
  color?: string;
  packaging?: { id: number; name: string; price: number };
  photo?: string; // photo envoyée par le client (/uploads/…)
}

export interface CartItem extends CartOptions {
  key: string; // identifie la ligne : même produit avec d'autres options = autre ligne
  product: Product;
  quantity: number;
  personalMessage: string;
}

export const cartLineKey = (productId: string, o: CartOptions = {}) =>
  [productId, o.color || "", o.packaging?.id || 0, o.photo || ""].join("|");

// Prix unitaire d'une ligne : prix du produit + supplément emballage.
export const unitPrice = (item: Pick<CartItem, "product" | "packaging">) => (item.product.price || 0) + (item.packaging?.price || 0);

interface CartState {
  items: CartItem[];
  promoCode: string;
  promoDiscount: number;
}

type CartAction =
  | { type: "ADD"; product: Product; quantity: number; personalMessage: string; options: CartOptions }
  | { type: "REMOVE"; key: string }
  | { type: "UPDATE_QTY"; key: string; quantity: number }
  | { type: "CLEAR" }
  | { type: "SET_CART"; items: CartItem[] }
  | { type: "APPLY_PROMO"; code: string; discount: number };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD": {
      const key = cartLineKey(action.product.id, action.options);
      const existing = state.items.find((i) => i.key === key);
      let newItems;
      if (existing) {
        newItems = state.items.map((i) =>
          i.key === key
            ? { ...i, quantity: i.quantity + action.quantity, personalMessage: action.personalMessage || i.personalMessage }
            : i
        );
      } else {
        newItems = [...state.items, { key, product: action.product, quantity: action.quantity, personalMessage: action.personalMessage, ...action.options }];
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("bc_cart", JSON.stringify(newItems));
      }
      return { ...state, items: newItems };
    }
    case "REMOVE": {
      const newItems = state.items.filter((i) => i.key !== action.key);
      if (typeof window !== "undefined") {
        localStorage.setItem("bc_cart", JSON.stringify(newItems));
      }
      return { ...state, items: newItems };
    }
    case "UPDATE_QTY": {
      let newItems;
      if (action.quantity <= 0) {
        newItems = state.items.filter((i) => i.key !== action.key);
      } else {
        newItems = state.items.map((i) =>
          i.key === action.key ? { ...i, quantity: action.quantity } : i
        );
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("bc_cart", JSON.stringify(newItems));
      }
      return { ...state, items: newItems };
    }
    case "CLEAR": {
      if (typeof window !== "undefined") {
        localStorage.removeItem("bc_cart");
        localStorage.removeItem("bc_promo");
      }
      return { items: [], promoCode: "", promoDiscount: 0 };
    }
    case "SET_CART": {
      return { ...state, items: action.items };
    }
    case "APPLY_PROMO": {
      if (typeof window !== "undefined") {
        localStorage.setItem("bc_promo", JSON.stringify({ code: action.code, discount: action.discount }));
      }
      return { ...state, promoCode: action.code, promoDiscount: action.discount };
    }
    default:
      return state;
  }
}

interface CartContextValue {
  cart: CartState;
  addToCart: (product: Product, quantity: number, personalMessage: string, options?: CartOptions) => void;
  removeFromCart: (key: string) => void;
  updateQty: (key: string, quantity: number) => void;
  clearCart: () => void;
  applyPromo: (code: string, discount: number) => void;
  cartCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

// ── Auth ───────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  updateUser: (updatedFields: Partial<User>) => void;
  login: (email: string, passwordHash: string) => Promise<boolean>;
  register: (name: string, email: string, passwordHash: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ── Provider ──────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const nextRouter = useNextRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [routerState, setRouterState] = useState<RouterState>({ page: "home", params: {} });
  const [isNavigating, setIsNavigating] = useState(false);
  const [cart, dispatch] = useReducer(cartReducer, { items: [], promoCode: "", promoDiscount: 0 });
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Synchroniser le panier depuis localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("bc_cart");
      if (savedCart) {
        try {
          const parsed = JSON.parse(savedCart);
          if (Array.isArray(parsed)) {
            // Les anciens paniers n'avaient pas de clé de ligne : on la recalcule.
            const validItems = parsed
              .filter((item) => item && item.product && typeof item.product.price === "number")
              .map((item) => ({ ...item, key: item.key || cartLineKey(item.product.id, item) }));
            dispatch({ type: "SET_CART", items: validItems });
          }
        } catch (e) {
          console.error("Error loading cart from localStorage", e);
        }
      }
      const savedPromo = localStorage.getItem("bc_promo");
      if (savedPromo) {
        try {
          const parsed = JSON.parse(savedPromo);
          dispatch({ type: "APPLY_PROMO", code: parsed.code, discount: parsed.discount });
        } catch (e) {
          console.error("Error loading promo code from localStorage", e);
        }
      }
    }
  }, []);

  // Charger la session utilisateur au démarrage
  useEffect(() => {
    setLoading(true);
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Not logged in");
      })
      .then((data) => {
        if (data.user) {
          setUser({
            id: data.user.id.toString(),
            name: data.user.name,
            email: data.user.email,
            phone: data.user.phone || "",
            address: data.user.address || "",
          });
        }
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // Déduire l'état du routeur local à partir du pathname de Next.js
  useEffect(() => {
    let page: PageName = "other";
    const params: Record<string, string> = {};

    if (pathname === "/") {
      page = "home";
    } else if (pathname.startsWith("/catalogue")) {
      page = "catalogue";
      searchParams.forEach((value, key) => {
        params[key] = value;
      });
    } else if (pathname.startsWith("/produit/")) {
      page = "product";
      params.slug = pathname.split("/").pop() || "";
    } else if (pathname === "/panier") {
      page = "cart";
    } else if (pathname === "/commander") {
      page = "checkout";
    } else if (pathname.startsWith("/confirmation/")) {
      page = "confirmation";
      params.orderNumber = pathname.split("/").pop() || "";
      if (searchParams.get("status") === "approved") {
        dispatch({ type: "CLEAR" });
      }
    } else if (pathname === "/compte") {
      page = "account";
    } else if (pathname === "/compte/commandes") {
      page = "my-orders";
    } else if (pathname === "/a-propos") {
      page = "about";
    } else if (pathname === "/contact") {
      page = "contact";
    } else if (pathname === "/suivi-commande") {
      page = "track-order";
    }

    setRouterState({ page, params });
    setIsNavigating(false);
  }, [pathname, searchParams]);

  const navigate = useCallback((page: PageName, params: Record<string, string> = {}) => {
    setIsNavigating(true);
    let path = "/";
    if (page === "catalogue") {
      const query = new URLSearchParams(params).toString();
      path = `/catalogue${query ? "?" + query : ""}`;
    } else if (page === "product") {
      path = `/produit/${params.slug || params.id}`;
    } else if (page === "cart") {
      path = "/panier";
    } else if (page === "checkout") {
      path = "/commander";
    } else if (page === "confirmation") {
      path = `/confirmation/${params.orderNumber}`;
    } else if (page === "account") {
      const query = new URLSearchParams(params).toString();
      path = `/compte${query ? "?" + query : ""}`;
    } else if (page === "my-orders") {
      path = "/compte/commandes";
    } else if (page === "about") {
      path = "/a-propos";
    } else if (page === "contact") {
      path = "/contact";
    } else if (page === "track-order") {
      path = "/suivi-commande";
    }

    nextRouter.push(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [nextRouter]);

  const addToCart = useCallback((product: Product, quantity: number, personalMessage: string, options: CartOptions = {}) => {
    dispatch({ type: "ADD", product, quantity, personalMessage, options });
    toast.success(`${product.name} ajouté au panier !`, {
      description: `Quantité : ${quantity}`,
      action: {
        label: "Voir le panier",
        onClick: () => navigate("cart"),
      },
    });
  }, [navigate]);

  const removeFromCart = useCallback((key: string) => {
    const item = cart.items.find((i) => i?.key === key);
    dispatch({ type: "REMOVE", key });
    if (item) {
      toast.info(`${item.product.name} retiré du panier.`);
    }
  }, [cart.items]);

  const updateQty = useCallback((key: string, quantity: number) => {
    dispatch({ type: "UPDATE_QTY", key, quantity });
  }, []);

  const clearCart = useCallback(() => dispatch({ type: "CLEAR" }), []);

  const applyPromo = useCallback((code: string, discount: number) => {
    dispatch({ type: "APPLY_PROMO", code, discount });
    if (code) {
      toast.success(`Code promo "${code}" appliqué avec succès !`);
    } else {
      toast.info("Code promo retiré.");
    }
  }, []);

  const cartCount = cart.items.reduce((s, i) => s + (i?.quantity || 0), 0);
  const subtotal = cart.items.reduce((s, i) => {
    if (!i || !i.product) return s;
    return s + unitPrice(i) * (i.quantity || 0);
  }, 0);

  const updateUser = useCallback((updated: Partial<User>) => {
    setUser((prev) => prev ? { ...prev, ...updated } : null);
  }, []);

  // Authentification via les API réelles
  const login = useCallback(async (email: string, passwordHash: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: passwordHash }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser({
          id: data.user.id.toString(),
          name: data.user.name,
          email: data.user.email,
          phone: data.user.phone || "",
          address: data.user.address || "",
        });
        toast.success(`Connexion réussie ! Bienvenue ${data.user.name}.`);
        return true;
      }
      toast.error(data.error || "Email ou mot de passe incorrect.");
      return false;
    } catch (e) {
      console.error(e);
      toast.error("Erreur de connexion au serveur.");
      return false;
    }
  }, []);

  const register = useCallback(async (name: string, email: string, passwordHash: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password: passwordHash }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser({
          id: data.user.id.toString(),
          name: data.user.name,
          email: data.user.email,
          phone: data.user.phone || "",
          address: data.user.address || "",
        });
        toast.success("Votre compte a été créé avec succès !");
        return true;
      }
      toast.error(data.error || "Impossible de créer le compte.");
      return false;
    } catch (e) {
      console.error(e);
      toast.error("Erreur réseau lors de la création du compte.");
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.info("Vous avez été déconnecté.");
    } catch (e) {
      console.error(e);
    }
    setUser(null);
  }, []);

  return (
    <RouterContext.Provider value={{ ...routerState, navigate, isNavigating, setIsNavigating }}>
      <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, applyPromo, cartCount, subtotal }}>
        <AuthContext.Provider value={{ user, loading, updateUser, login, register, logout }}>
          {children}
        </AuthContext.Provider>
      </CartContext.Provider>
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter outside AppProvider");
  return ctx;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart outside AppProvider");
  return ctx;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AppProvider");
  return ctx;
}
