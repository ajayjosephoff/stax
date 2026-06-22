import { Profile } from '@/types';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Session, User } from '@supabase/supabase-js';

type AuthState = {
  isAuthenticated: boolean;
  isOnboarded: boolean;
  user: User | null;
  session: Session | null | undefined;
  profile: Profile | null;
};

const initialState: AuthState = {
  isAuthenticated: false,
  isOnboarded: false,
  user: null,
  session: undefined,
  profile: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession: (state, action: PayloadAction<Session | null>) => {
      state.session = action.payload;
      state.isAuthenticated = !!action.payload;
      state.user = action.payload?.user ?? null;
      if (!action.payload) state.profile = null;
    },
    setProfile: (state, action: PayloadAction<Profile | null>) => {
      state.profile = action.payload;
      state.isOnboarded = !!action.payload;
    },
    setSessionWithProfile: (
      state,
      action: PayloadAction<{ session: Session | null; profile: Profile | null }>
    ) => {
      state.session = action.payload.session;
      state.profile = action.payload.profile;
      state.isAuthenticated = !!action.payload.session;
      state.isOnboarded = !!action.payload.profile;
      state.user = action.payload.session?.user ?? null;
    },
    setOnboarded: (state, action: PayloadAction<boolean>) => {
      state.isOnboarded = action.payload;
    },
    clearSession: state => {
      state.session = null;
      state.isAuthenticated = false;
      state.user = null;
      state.isOnboarded = false;
      state.profile = null;
    },

    // ✅ NEW: update one or more profile fields locally
    updateProfileField: (state, action: PayloadAction<Partial<Profile>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
  },
});

export const {
  setSession,
  clearSession,
  setOnboarded,
  setProfile,
  setSessionWithProfile,
  updateProfileField,
} = authSlice.actions;

export default authSlice.reducer;
