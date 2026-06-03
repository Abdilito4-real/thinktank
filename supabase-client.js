// Supabase Client Initialization
import { config } from './config.js';

const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_ANON_KEY = config.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error('Missing Supabase credentials in config.js');
}

// Lazy initialize on first use
let supabaseClient = null;

export async function getSupabase() {
    if (supabaseClient) return supabaseClient;
    
    // Wait for window.supabase (from CDN)
    if (!window.supabase) {
        await new Promise(resolve => {
            const check = setInterval(() => {
                if (window.supabase) {
                    clearInterval(check);
                    resolve();
                }
            }, 50);
            setTimeout(() => clearInterval(check), 5000); // timeout after 5s
        });
    }
    
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return supabaseClient;
}

// Helper function to get storage URL
export function getStorageUrl(bucket, path) {
    return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

// Helper function to upload image
export async function uploadImage(bucket, file, folder) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error, data } = await supabase.storage
        .from(bucket)
        .upload(filePath, file);

    if (error) throw error;
    return { path: filePath, url: getStorageUrl(bucket, filePath) };
}

export default supabase;
