-- Add image columns to agents and testimonials tables for profile pictures

-- Add agent_image_url to agents table
ALTER TABLE agents
ADD COLUMN IF NOT EXISTS agent_image_url TEXT;

-- Add testimonial_image_url to testimonials table
ALTER TABLE testimonials
ADD COLUMN IF NOT EXISTS testimonial_image_url TEXT;

-- (Note: properties table already has image_url and images columns from previous SQL)
-- If needed, verify properties table has these columns:
-- ALTER TABLE properties ADD COLUMN IF NOT EXISTS image_url TEXT;
-- ALTER TABLE properties ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb;
