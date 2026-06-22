import { supabase } from '@/configs/supabase';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';

export const signUpWithEmail = async (email: string, password: string, firstname?: string) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { firstname },
      },
    });

    if (error) {
      console.error('Sign-up error:', error.message);
      return { user: null, error };
    }

    return { user: data.user, error: null };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { user: null, error: err as any };
  }
};

export const signInWithEmail = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Sign-in error:', error.message);
      return { user: null, error };
    }

    return { user: data.user, error: null };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { user: null, error: err as any };
  }
};

export const logoutUser = async () => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Logout error:', error.message);
      return { success: false, error };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Unexpected logout error:', err);
    return { success: false, error: err as any };
  }
};

export const resendVerificationEmail = async (email: string) => {
  try {
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    if (error) {
      return { success: false, error };
    }
    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err };
  }
};

export const forgotPasswordEmail = async (email: string) => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      return { success: false, error };
    }
    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err };
  }
};

// Auth session helpers
export const getCurrentSession = async (): Promise<{
  session: Session | null;
  error: unknown | null;
}> => {
  try {
    const { data, error } = await supabase.auth.getSession();
    return { session: data?.session ?? null, error };
  } catch (err) {
    return { session: null, error: err };
  }
};

export const subscribeToAuthChanges = (
  callback: (event: AuthChangeEvent, session: Session | null) => void
) => {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return data.subscription;
};

export const changePassword = async (currentPassword: string, newPassword: string) => {
  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user?.email) {
      throw new Error('Unable to fetch current user.');
    }

    const { user: reauthUser, error: reauthError } = await signInWithEmail(
      user.email,
      currentPassword
    );

    if (reauthError || !reauthUser) {
      throw new Error('Current password is incorrect.');
    }

    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;

    return { success: true, data };
  } catch (err: any) {
    console.error('Error changing password:', err.message);
    return { success: false, error: err.message };
  }
};
