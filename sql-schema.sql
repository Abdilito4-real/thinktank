-- ===========================
-- Think-Tank Properties Database Schema
-- ===========================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===========================
-- TABLES
-- ===========================

-- Agents Table (no dependencies)
CREATE TABLE IF NOT EXISTS agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    whatsapp VARCHAR(20),
    photo_url VARCHAR(500),
    position VARCHAR(100),
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Properties Table (depends on agents)
CREATE TABLE IF NOT EXISTS properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    property_type VARCHAR(50) NOT NULL CHECK (property_type IN ('Residential', 'Commercial', 'Land', 'Mixed-Use')),
    status VARCHAR(50) NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Sold', 'Rented', 'Coming Soon')),
    price BIGINT NOT NULL,
    bedrooms INTEGER,
    bathrooms INTEGER,
    size DECIMAL(10, 2),
    size_unit VARCHAR(10) DEFAULT 'sqm',
    location VARCHAR(255),
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    year_built INTEGER,
    amenities TEXT[] DEFAULT '{}',
    featured BOOLEAN DEFAULT FALSE,
    agent_id UUID REFERENCES agents(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Property Images Table (depends on properties)
CREATE TABLE IF NOT EXISTS property_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    alt_text VARCHAR(255),
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Inquiries Table (depends on properties)
CREATE TABLE IF NOT EXISTS inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    message TEXT NOT NULL,
    property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Interested', 'Not Interested', 'Closed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Testimonials Table (no dependencies)
CREATE TABLE IF NOT EXISTS testimonials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_name VARCHAR(255) NOT NULL,
    comment TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    client_photo_url VARCHAR(500),
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Admin Users Table (depends on auth.users)
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'editor' CHECK (role IN ('admin', 'editor', 'viewer')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===========================
-- INDEXES
-- ===========================

CREATE INDEX IF NOT EXISTS idx_properties_featured ON properties(featured) WHERE featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_properties_property_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_properties_slug ON properties(slug);
CREATE INDEX IF NOT EXISTS idx_properties_year_built ON properties(year_built);
CREATE INDEX IF NOT EXISTS idx_properties_amenities ON properties USING GIN (amenities);
CREATE INDEX IF NOT EXISTS idx_property_images_property_id ON property_images(property_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_property_id ON inquiries(property_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_testimonials_featured ON testimonials(featured) WHERE featured = TRUE;

-- ===========================
-- ROW LEVEL SECURITY (RLS)
-- ===========================

-- Enable RLS on all tables
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- ===========================
-- PROPERTIES - RLS Policies
-- ===========================

-- Public can read published/available properties
CREATE POLICY "Public can read available properties"
ON properties FOR SELECT
USING (status = 'Available' OR status = 'Coming Soon');

-- Admins can read all properties
CREATE POLICY "Admins can read all properties"
ON properties FOR SELECT
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can insert properties
CREATE POLICY "Admins can insert properties"
ON properties FOR INSERT
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can update properties
CREATE POLICY "Admins can update properties"
ON properties FOR UPDATE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
))
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can delete properties
CREATE POLICY "Admins can delete properties"
ON properties FOR DELETE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- ===========================
-- PROPERTY_IMAGES - RLS Policies
-- ===========================

-- Public can read images of available properties
CREATE POLICY "Public can read images of available properties"
ON property_images FOR SELECT
USING (EXISTS (
    SELECT 1 FROM properties WHERE properties.id = property_images.property_id 
    AND (properties.status = 'Available' OR properties.status = 'Coming Soon')
));

-- Admins can read all images
CREATE POLICY "Admins can read all images"
ON property_images FOR SELECT
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can insert images
CREATE POLICY "Admins can insert images"
ON property_images FOR INSERT
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can update images
CREATE POLICY "Admins can update images"
ON property_images FOR UPDATE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
))
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can delete images
CREATE POLICY "Admins can delete images"
ON property_images FOR DELETE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- ===========================
-- INQUIRIES - RLS Policies
-- ===========================

-- Anyone can insert inquiries
CREATE POLICY "Anyone can insert inquiries"
ON inquiries FOR INSERT
WITH CHECK (true);

-- Admins can read all inquiries
CREATE POLICY "Admins can read inquiries"
ON inquiries FOR SELECT
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can update inquiries
CREATE POLICY "Admins can update inquiries"
ON inquiries FOR UPDATE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
))
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can delete inquiries
CREATE POLICY "Admins can delete inquiries"
ON inquiries FOR DELETE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- ===========================
-- AGENTS - RLS Policies
-- ===========================

-- Public can read agents
CREATE POLICY "Public can read agents"
ON agents FOR SELECT
USING (true);

-- Admins can insert agents
CREATE POLICY "Admins can insert agents"
ON agents FOR INSERT
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can update agents
CREATE POLICY "Admins can update agents"
ON agents FOR UPDATE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
))
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can delete agents
CREATE POLICY "Admins can delete agents"
ON agents FOR DELETE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- ===========================
-- TESTIMONIALS - RLS Policies
-- ===========================

-- Public can read featured testimonials
CREATE POLICY "Public can read featured testimonials"
ON testimonials FOR SELECT
USING (featured = TRUE);

-- Admins can read all testimonials
CREATE POLICY "Admins can read all testimonials"
ON testimonials FOR SELECT
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can insert testimonials
CREATE POLICY "Admins can insert testimonials"
ON testimonials FOR INSERT
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can update testimonials
CREATE POLICY "Admins can update testimonials"
ON testimonials FOR UPDATE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
))
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Admins can delete testimonials
CREATE POLICY "Admins can delete testimonials"
ON testimonials FOR DELETE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- ===========================
-- ADMIN_USERS - RLS Policies
-- ===========================

-- Admins can read other admins
CREATE POLICY "Admins can read admin users"
ON admin_users FOR SELECT
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
));

-- Only super admins can insert admin users
CREATE POLICY "Admins can insert admin users"
ON admin_users FOR INSERT
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid() AND role = 'admin'
));

-- Admins can update admin users
CREATE POLICY "Admins can update admin users"
ON admin_users FOR UPDATE
USING (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid() AND role = 'admin'
))
WITH CHECK (auth.role() = 'authenticated' AND EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid() AND role = 'admin'
));

-- ===========================
-- FUNCTIONS & TRIGGERS
-- ===========================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inquiries_updated_at BEFORE UPDATE ON inquiries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_agents_updated_at BEFORE UPDATE ON agents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_testimonials_updated_at BEFORE UPDATE ON testimonials
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
