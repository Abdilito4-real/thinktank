// Authentication Module
import { getSupabase } from './supabase-client.js';

export class AuthAPI {
    // Sign up new user
    static async signUp(email, password) {
        const supabase = await getSupabase();
        const { data, error } = await supabase.auth.signUp({
            email,
            password
        });

        if (error) throw error;
        return data;
    }

    // Login
    static async login(email, password) {
        const supabase = await getSupabase();
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;
        return data;
    }

    // Logout
    static async logout() {
        const supabase = await getSupabase();
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    }

    // Get current user
    static async getCurrentUser() {
        const supabase = await getSupabase();
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    }

    // Check if user is admin
    static async isAdmin(userId) {
        const supabase = await getSupabase();
        const { data, error } = await supabase
            .from('admin_users')
            .select('role')
            .eq('id', userId)
            .single();

        if (error) return false;
        return data && data.role !== 'viewer';
    }

    // Reset password
    static async resetPassword(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
    }

    // Update password
    static async updatePassword(newPassword) {
        const { error } = await supabase.auth.updateUser({
            password: newPassword
        });

        if (error) throw error;
    }

    // Get session
    static async getSession() {
        const { data: { session } } = await supabase.auth.getSession();
        return session;
    }

    // Watch auth state changes
    static onAuthStateChange(callback) {
        return supabase.auth.onAuthStateChange((event, session) => {
            callback(event, session);
        });
    }
}
