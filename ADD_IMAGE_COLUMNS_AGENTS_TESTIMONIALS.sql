-- Add image columns to agents and testimonials tables for profile pictures
-- Run this in Supabase SQL Editor to enable image uploads

-- Add agent_image_url to agents table
ALTER TABLE agents
ADD COLUMN IF NOT EXISTS agent_image_url TEXT;

-- Add testimonial_image_url to testimonials table
ALTER TABLE testimonials
ADD COLUMN IF NOT EXISTS testimonial_image_url TEXT;

-- If you haven't run the properties image columns yet, uncomment below:
-- ALTER TABLE properties ADD COLUMN IF NOT EXISTS image_url TEXT;
-- ALTER TABLE properties ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb;
