import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark';

interface UIState {
  theme: Theme;
  cartDrawerOpen: boolean;
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  toggleCartDrawer: () => void;
  setCartDrawerOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleSearch: () => void;
  setSearchOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      cartDrawerOpen: false,
      mobileMenuOpen: false,
      searchOpen: false,

      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
        set({ theme: newTheme });
      },

      setTheme: (theme: Theme) => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        set({ theme });
      },

      toggleCartDrawer: () => {
        set({ cartDrawerOpen: !get().cartDrawerOpen, mobileMenuOpen: false });
      },

      setCartDrawerOpen: (open: boolean) => {
        set({ cartDrawerOpen: open });
      },

      toggleMobileMenu: () => {
        set({ mobileMenuOpen: !get().mobileMenuOpen, cartDrawerOpen: false });
      },

      setMobileMenuOpen: (open: boolean) => {
        set({ mobileMenuOpen: open });
      },

      toggleSearch: () => {
        set({ searchOpen: !get().searchOpen });
      },

      setSearchOpen: (open: boolean) => {
        set({ searchOpen: open });
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => {
        return (state) => {
          if (state) {
            document.documentElement.classList.toggle('dark', state.theme === 'dark');
          }
        };
      },
    }
  )
);
