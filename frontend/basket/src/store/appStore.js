import { createStore } from "zustand/vanilla";
import { useStore } from "zustand";

const savedToken = () => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("token");
};
const savedAdminToken = () => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("adminToken");
};

export const appStore = createStore((set) => ({
  token: savedToken(),
  adminToken: savedAdminToken(),
  cartItems: [],
  setToken: (token) => {
    if (typeof window !== "undefined") {
      if (token) window.localStorage.setItem("token", token);
      else window.localStorage.removeItem("token");
    }
    set({ token: token || null });
  },
  setAdminToken: (token) => {
    if (typeof window !== "undefined") {
      if (token) window.localStorage.setItem("adminToken", token);
      else window.localStorage.removeItem("adminToken");
    }
    set({ adminToken: token || null });
  },
  setCart: (cart) => set({ cartItems: cart?.items || [] }),
  logout: () => {
    if (typeof window !== "undefined") window.localStorage.removeItem("token");
    set({ token: null, cartItems: [] });
  },
}));

export const useAppStore = (selector) => useStore(appStore, selector);

export const authConfig = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});
