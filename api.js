// Property Management API
import { getSupabase } from './supabase-client.js';

export class PropertyAPI {
    // Fetch all available properties
    static async getProperties(filters = {}) {
        const supabase = await getSupabase();
        
        let query = supabase
            .from('properties')
            .select(`
                *,
                property_images(id, image_url, is_primary),
                agents(id, name, phone, email, whatsapp, photo_url)
            `)
            .eq('status', 'Available');

        // Apply filters
        if (filters.property_type) {
            query = query.eq('property_type', filters.property_type);
        }
        if (filters.minPrice !== undefined) {
            query = query.gte('price', filters.minPrice);
        }
        if (filters.maxPrice !== undefined) {
            query = query.lte('price', filters.maxPrice);
        }
        if (filters.bedrooms !== undefined) {
            query = query.eq('bedrooms', filters.bedrooms);
        }
        if (filters.location) {
            query = query.ilike('location', `%${filters.location}%`);
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    }

    // Fetch featured properties
    static async getFeaturedProperties(limit = 3) {
        const supabase = await getSupabase();
        
        const { data, error } = await supabase
            .from('properties')
            .select(`
                *,
                property_images(id, image_url, is_primary),
                agents(id, name, phone, email)
            `)
            .eq('featured', true)
            .eq('status', 'Available')
            .limit(limit);

        if (error) throw error;
        return data;
    }

    // Fetch single property by ID
    static async getProperty(id) {
        const supabase = await getSupabase();
        
        const { data, error } = await supabase
            .from('properties')
            .select(`
                *,
                property_images(id, image_url, is_primary, alt_text, display_order),
                agents(id, name, phone, email, whatsapp, photo_url, position, bio)
            `)
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    }

    // Search properties by keyword
    static async searchProperties(keyword) {
        const { data, error } = await supabase
            .from('properties')
            .select(`
                *,
                property_images(id, image_url, is_primary)
            `)
            .eq('status', 'Available')
            .or(`title.ilike.%${keyword}%,description.ilike.%${keyword}%,location.ilike.%${keyword}%`);

        if (error) throw error;
        return data;
    }

    // Create property (admin only)
    static async createProperty(propertyData) {
        const { data, error } = await supabase
            .from('properties')
            .insert([propertyData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Update property (admin only)
    static async updateProperty(id, propertyData) {
        const { data, error } = await supabase
            .from('properties')
            .update(propertyData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Delete property (admin only)
    static async deleteProperty(id) {
        const { error } = await supabase
            .from('properties')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
}

export class ImageAPI {
    // Add image to property
    static async addImage(propertyId, imagePath, imageUrl, isPrimary = false) {
        const { data, error } = await supabase
            .from('property_images')
            .insert([{
                property_id: propertyId,
                image_url: imageUrl,
                is_primary: isPrimary
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Delete image
    static async deleteImage(id) {
        const { error } = await supabase
            .from('property_images')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    // Set image as primary
    static async setPrimaryImage(propertyId, imageId) {
        // Remove primary from others
        await supabase
            .from('property_images')
            .update({ is_primary: false })
            .eq('property_id', propertyId);

        // Set new primary
        const { data, error } = await supabase
            .from('property_images')
            .update({ is_primary: true })
            .eq('id', imageId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

export class InquiryAPI {
    // Create inquiry
    static async createInquiry(inquiryData) {
        const supabase = await getSupabase();
        
        const { data, error } = await supabase
            .from('inquiries')
            .insert([inquiryData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Get inquiries (admin only)
    static async getInquiries(filters = {}) {
        let query = supabase
            .from('inquiries')
            .select('*')
            .order('created_at', { ascending: false });

        if (filters.status) {
            query = query.eq('status', filters.status);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data;
    }

    // Update inquiry status (admin only)
    static async updateInquiryStatus(id, status) {
        const { data, error } = await supabase
            .from('inquiries')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Delete inquiry (admin only)
    static async deleteInquiry(id) {
        const { error } = await supabase
            .from('inquiries')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
}

export class AgentAPI {
    // Get all agents
    static async getAgents() {
        const supabase = await getSupabase();
        
        const { data, error } = await supabase
            .from('agents')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    // Get single agent
    static async getAgent(id) {
        const supabase = await getSupabase();
        
        const { data, error } = await supabase
            .from('agents')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    }

    // Create agent (admin only)
    static async createAgent(agentData) {
        const { data, error } = await supabase
            .from('agents')
            .insert([agentData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Update agent (admin only)
    static async updateAgent(id, agentData) {
        const { data, error } = await supabase
            .from('agents')
            .update(agentData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Delete agent (admin only)
    static async deleteAgent(id) {
        const { error } = await supabase
            .from('agents')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
}

export class TestimonialAPI {
    // Get featured testimonials
    static async getFeaturedTestimonials(limit = 10) {
        const supabase = await getSupabase();
        
        const { data, error } = await supabase
            .from('testimonials')
            .select('*')
            .eq('featured', true)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) throw error;
        return data;
    }

    // Get all testimonials (admin)
    static async getTestimonials() {
        const supabase = await getSupabase();
        
        const { data, error } = await supabase
            .from('testimonials')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    // Create testimonial (admin only)
    static async createTestimonial(testimonialData) {
        const { data, error } = await supabase
            .from('testimonials')
            .insert([testimonialData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Update testimonial (admin only)
    static async updateTestimonial(id, testimonialData) {
        const { data, error } = await supabase
            .from('testimonials')
            .update(testimonialData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Delete testimonial (admin only)
    static async deleteTestimonial(id) {
        const { error } = await supabase
            .from('testimonials')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
}

export class AdminAPI {
    // Create admin user (requires service role key)
    static async createAdminUser(email, password, role = 'editor') {
        try {
            // Sign up the user
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password
            });

            if (authError) throw authError;

            const userId = authData.user.id;

            // Add to admin_users table
            const { data: adminData, error: adminError } = await supabase
                .from('admin_users')
                .insert([{
                    id: userId,
                    role: role
                }])
                .select()
                .single();

            if (adminError) throw adminError;

            return { user: authData.user, admin: adminData };
        } catch (error) {
            throw new Error(`Admin creation failed: ${error.message}`);
        }
    }

    // Get all admin users
    static async getAdminUsers() {
        const { data, error } = await supabase
            .from('admin_users')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    // Update admin role
    static async updateAdminRole(userId, role) {
        const { data, error } = await supabase
            .from('admin_users')
            .update({ role })
            .eq('id', userId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Delete admin user
    static async deleteAdmin(userId) {
        const { error } = await supabase
            .from('admin_users')
            .delete()
            .eq('id', userId);

        if (error) throw error;
    }

    // Get current user role
    static async getCurrentUserRole() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('admin_users')
            .select('role')
            .eq('id', user.id)
            .single();

        if (error) return null;
        return data?.role;
    }
}
