import axios from "axios";
import * as SecureStore from "expo-secure-store";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL + "/api/v1";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const url = error.config?.url || "";
    if (url.startsWith("/auth/")) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !isRefreshing) {
      const refresh = await SecureStore.getItemAsync("refresh_token");
      if (refresh) {
        isRefreshing = true;
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refresh_token: refresh });
          await SecureStore.setItemAsync("access_token", data.access_token);
          await SecureStore.setItemAsync("refresh_token", data.refresh_token);
          error.config.headers.Authorization = `Bearer ${data.access_token}`;
          isRefreshing = false;
          return api.request(error.config);
        } catch {
          isRefreshing = false;
          await SecureStore.deleteItemAsync("access_token");
          await SecureStore.deleteItemAsync("refresh_token");
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
export { api };

// --- Auth ---
export const authApi = {
  register: (data: object) => api.post("/auth/register", data),
  login: (email: string, password: string) => api.post("/auth/login", { email, password }),
  refresh: (refresh_token: string) => api.post("/auth/refresh", { refresh_token }),
  me: () => api.get("/auth/me"),
  forgotPassword: (email: string) => api.post("/auth/forgot-password", { email }),
  verifyOtp: (email: string, otp: string) => api.post("/auth/verify-otp", { email, otp }),
  resetPassword: (email: string, otp: string, new_password: string) =>
    api.post("/auth/reset-password", { email, otp, new_password }),
};

// --- Businesses ---
export const businessApi = {
  list: (params?: object) => api.get("/businesses", { params }),
  my: () => api.get("/businesses/my"),
  get: (slug: string) => api.get(`/businesses/${slug}`),
  create: (data: object) => api.post("/businesses", data),
  update: (slug: string, data: object) => api.patch(`/businesses/${slug}`, data),
};

// --- Products ---
export const productApi = {
  list: (params?: object) => api.get("/products", { params }),
  get: (slug: string) => api.get(`/products/${slug}`),
  create: (data: object) => api.post("/products", data),
  update: (id: number, data: object) => api.patch(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
};

// --- Enquiries ---
export const enquiryApi = {
  send: (data: object) => api.post("/enquiries", data),
  myBusiness: () => api.get("/enquiries/my-business"),
  respond: (enquiryId: number, response: string) =>
    api.patch(`/enquiries/${enquiryId}/respond`, { response }),
};

// --- Bookings ---
export const bookingApi = {
  create: (data: object) => api.post("/bookings", data),
  received: (params?: object) => api.get("/bookings/received", { params }),
  sent: (params?: object) => api.get("/bookings/sent", { params }),
  update: (id: number, data: object) => api.patch(`/bookings/${id}`, data),
};

// --- Orders ---
export const orderApi = {
  sales: (params?: object) => api.get("/orders/sales", { params }),
  purchases: (params?: object) => api.get("/orders/purchases", { params }),
  accept: (id: number) => api.patch(`/orders/${id}/accept`),
};

// --- Reviews ---
export const reviewApi = {
  list: (businessId: number, params?: object) =>
    api.get(`/businesses/${businessId}/reviews`, { params }),
  submit: (businessId: number, data: object) =>
    api.post(`/businesses/${businessId}/reviews`, data),
};

// --- Categories ---
export const categoryApi = {
  list: () => api.get("/categories"),
};

// --- Subscriptions ---
export const subscriptionApi = {
  plans: () => api.get("/subscriptions/plans"),
  myStatus: () => api.get("/subscriptions/my-status"),
  startTrial: () => api.post("/subscriptions/start-trial"),
  submitManualPayment: (data: object) => api.post("/subscriptions/manual-payment", data),
  myPayments: () => api.get("/subscriptions/my-payments"),
};
