/**
 * User store
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../core/types/auth.types';

const ORG_STORAGE_KEY = 'workhub_active_org_id';

interface UserStoreState {
  profile: User | null;
  setProfile: (profile: User | null) => void;
  activeOrganizationId: string | null;
  setActiveOrganizationId: (id: string | null) => void;
}

export const useUserStore = create<UserStoreState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
      activeOrganizationId: null,
      setActiveOrganizationId: (id) => set({ activeOrganizationId: id }),
    }),
    {
      name: ORG_STORAGE_KEY,
      // Only persist the org selection — profile comes from the auth session
      partialize: (state) => ({ activeOrganizationId: state.activeOrganizationId }),
    }
  )
);
