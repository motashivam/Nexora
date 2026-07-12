import { create } from 'zustand';

interface UserState {
  customerId: string;
  firstName: string;
  lastName: string;
  email: string;
  isLoggedIn: boolean;
  setUserInfo: (info: Partial<Omit<UserState, 'setUserInfo'>>) => void;
}

export const useUserStore = create<UserState>((set) => ({
  customerId: 'CUST_10002',
  firstName: 'Shivam',
  lastName: 'Mehta',
  email: 'shivam@example.com',
  isLoggedIn: true,
  setUserInfo: (info) => set((state) => ({ ...state, ...info })),
}));
