import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = __DEV__ ? "http://10.0.2.2:4000/api" : "https://api.paniermalin.fr/api";

interface RequestOptions {
  method?: string;
  body?: any;
  auth?: boolean;
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true } = options;

  const headers: Record<string, string> = { "Content-Type": "application/json" };

  if (auth) {
    const token = await AsyncStorage.getItem("token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const config: RequestInit = { method, headers };
  if (body) config.body = JSON.stringify(body);

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || "Erreur serveur");
  }

  return data;
}

export const api = {
  auth: {
    register: (data: { email: string; password: string; firstName?: string; lastName?: string }) =>
      apiRequest<{ user: any; token: string }>("/auth/register", { method: "POST", body: data, auth: false }),
    login: (data: { email: string; password: string }) =>
      apiRequest<{ user: any; token: string }>("/auth/login", { method: "POST", body: data, auth: false }),
    googleLogin: (data: { googleId: string; email: string; firstName?: string; lastName?: string; avatar?: string }) =>
      apiRequest<{ user: any; token: string }>("/auth/google", { method: "POST", body: data, auth: false }),
    forgotPassword: (email: string) =>
      apiRequest<{ message: string }>("/auth/forgot-password", { method: "POST", body: { email }, auth: false }),
    resetPassword: (data: { token: string; password: string }) =>
      apiRequest<{ user: any; token: string }>("/auth/reset-password", { method: "POST", body: data, auth: false }),
    getProfile: () => apiRequest<{ user: any }>("/auth/profile"),
    updateProfile: (data: any) => apiRequest<{ user: any }>("/auth/profile", { method: "PUT", body: data }),
  },

  products: {
    search: (q: string, page = 1) => apiRequest<{ products: any[]; pagination: any }>(`/products/search?q=${q}&page=${page}`),
    categories: () => apiRequest<{ categories: string[] }>("/products/categories"),
    get: (id: string) => apiRequest<{ product: any }>(`/products/${id}`),
  },

  stores: {
    nearby: (lat: number, lng: number, radius = 10) =>
      apiRequest<{ stores: any[] }>(`/stores/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),
  },

  lists: {
    getAll: () => apiRequest<{ lists: any[] }>("/lists"),
    create: (name: string) => apiRequest<{ list: any }>("/lists", { method: "POST", body: { name } }),
    get: (id: string) => apiRequest<{ list: any }>(`/lists/${id}`),
    update: (id: string, name: string) => apiRequest<{ list: any }>(`/lists/${id}`, { method: "PUT", body: { name } }),
    delete: (id: string) => apiRequest<void>(`/lists/${id}`, { method: "DELETE" }),
    addItem: (listId: string, productId: string, quantity: number) =>
      apiRequest<{ item: any }>(`/lists/${listId}/items`, { method: "POST", body: { productId, quantity } }),
    removeItem: (listId: string, itemId: string) =>
      apiRequest<void>(`/lists/${listId}/items/${itemId}`, { method: "DELETE" }),
    duplicate: (id: string) => apiRequest<{ list: any }>(`/lists/${id}/duplicate`, { method: "POST" }),
  },

  comparisons: {
    compare: (data: { lat: number; lng: number; radius: number; listId: string; mode: string }) =>
      apiRequest<any>("/comparisons", { method: "POST", body: data }),
    history: () => apiRequest<{ comparisons: any[] }>("/comparisons/history"),
    get: (id: string) => apiRequest<{ comparison: any }>(`/comparisons/${id}`),
  },
};
