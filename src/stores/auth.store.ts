import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../config/storage.config';

// 定义用户状态
export interface UserState {
  isLoggedIn: boolean;
  username?: string;
  id?: number;
  email?: string;
  avatar?: string;
  joinDate?: string;
}

// 认证 Store 状态接口
interface AuthState {
  userState: UserState;
  isLoading: boolean;
  login: (
    username: string,
    avatar?: string,
    id?: number,
    email?: string
  ) => void;
  logout: () => void;
  setUserState: (userState: UserState) => void;
  checkAuth: () => Promise<void>;
}

// 默认用户状态
export const defaultUserState: UserState = {
  isLoggedIn: false,
};

// 创建认证 Store
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      userState: defaultUserState,
      isLoading: false,

      // 登录方法
      login: (
        username: string,
        avatar?: string,
        id?: number,
        email?: string
      ) => {
        const newUserState: UserState = {
          isLoggedIn: true,
          username,
          id,
          email,
          avatar,
          joinDate: new Date().toISOString(),
        };
        set({ userState: newUserState });
      },

      // 登出方法
      logout: () => {
        set({ userState: { isLoggedIn: false } });
      },

      // 设置用户状态
      setUserState: (userState: UserState) => {
        set({ userState });
      },

      // 检查认证状态（用于初始化）
      checkAuth: async () => {
        set({ isLoading: true });
        try {
          // 这里可以添加检查认证状态的逻辑
          // 例如验证 token 是否有效等
          const { userState } = get();

          // 如果有用户信息但没有 joinDate，补充默认值
          if (userState.isLoggedIn && !userState.joinDate) {
            set({
              userState: {
                ...userState,
                joinDate: new Date().toISOString(),
              },
            });
          }
        } catch (error) {
          console.error('Failed to check auth status:', error);
          // 认证检查失败时，重置为未登录状态
          set({ userState: { isLoggedIn: false } });
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: STORAGE_KEYS.USER_STATE,
      partialize: state => ({ userState: state.userState }),
    }
  )
);
