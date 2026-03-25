import { supabase } from './supabaseClient';

export const AuthService = {
  async signUp(email: string, password: string, fullName: string, phone: string, tcNo: string, address: string, role: 'user' | 'owner', plate?: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone_number: phone,
          tc_no: tcNo,
          address: address,
          role: role,
          plate: plate,
        },
      },
    });
    return { data, error };
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    return { data, error };
  },
};
