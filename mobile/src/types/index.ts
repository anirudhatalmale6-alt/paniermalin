export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  role: "user" | "admin";
  isPremium: boolean;
  premiumExpiresAt: string | null;
  comparisonsUsedThisMonth: number;
  totalSavings: number;
  defaultLat: number | null;
  defaultLng: number | null;
  defaultRadius: number;
}

export interface Store {
  id: string;
  name: string;
  chain: string;
  logo: string | null;
  address: string;
  city: string;
  postalCode: string;
  lat: number;
  lng: number;
  distance?: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string | null;
  category: string;
  unit: string | null;
  ean: string | null;
  image: string | null;
}

export interface ShoppingList {
  id: string;
  name: string;
  items: ShoppingListItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ShoppingListItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
}

export interface ComparisonResult {
  storeId: string;
  storeName: string;
  chain: string;
  address: string;
  distance: string;
  total: number;
  availableCount: number;
  missingCount: number;
  items: ComparisonItem[];
}

export interface ComparisonItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number | null;
  available: boolean;
  isPromo: boolean;
}

export interface Comparison {
  id: string;
  results: {
    stores: ComparisonResult[];
    multiStore: MultiStoreResult | null;
  };
  bestTotal: number;
  worstTotal: number;
  savings: number;
  itemCount: number;
  createdAt: string;
}

export interface MultiStoreResult {
  total: number;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    storeId: string;
    storeName: string;
    chain: string;
  }[];
}
