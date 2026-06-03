// Main app initialization
import { PropertyAPI, InquiryAPI, TestimonialAPI } from './api.js';
import { SEO } from './seo.js';
import { formatPrice, debounce } from './utils.js';

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Load featured properties
        await loadFeaturedProperties();
        
        // Load testimonials
        await loadTestimonials();
        
        // Setup contact form
        setupContactForm();
        
        // Setup mobile menu
        setupMobileMenu();
        
        // Set homepage meta tags
        SEO.setMetaTags({
            title: 'Think-Tank Properties - Premium Real Estate',
            description: 'Discover premium properties with Think-Tank Properties. Browse, search, and find your perfect property today.',
            image: '/assets/og-image.jpg',
            url: window.location.href
        });
        
    } catch (error) {
        console.error('Error loading homepage:', error);
    }
});

async function loadFeaturedProperties() {
    try {
        const container = document.getElementById('featured-properties');
        const properties = await PropertyAPI.getFeaturedProperties(3);
        
        if (properties.length === 0) {
            container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No featured properties available yet.</p>';
            return;
        }
        
        // Render all featured properties with enhanced design
        properties.forEach((property, index) => {
            const description = property.description ? property.description.substring(0, 100) + '...' : '';
            const amenities = property.amenities ? (Array.isArray(property.amenities) ? property.amenities : JSON.parse(property.amenities || '[]')) : [];
            const year = property.year_built ? `Built ${property.year_built}` : '';
            
            // Use image_url if available, otherwise use first image from property_images array
            const imageUrl = property.image_url || property.property_images?.[0]?.image_url || '/assets/placeholder.jpg';
            
            const card = document.createElement('div');
            card.className = `property-card${index === 0 ? ' featured' : ''}`;
            card.innerHTML = `
                <div class="property-image">
                    <img src="${imageUrl}" alt="${property.title}">
                    <span class="property-status">${property.status}</span>
                </div>
                <div class="property-content">
                    <h3 class="property-title">${property.title}</h3>
                    <p class="property-location">📍 ${property.location}</p>
                    
                    <div class="property-features-grid">
                        ${property.bedrooms ? `<div class="feature-item"><strong>${property.bedrooms}</strong><span>Bedrooms</span></div>` : ''}
                        ${property.bathrooms ? `<div class="feature-item"><strong>${property.bathrooms}</strong><span>Bathrooms</span></div>` : ''}
                        ${property.size ? `<div class="feature-item"><strong>${property.size}</strong><span>${property.size_unit}</span></div>` : ''}
                        ${property.property_type ? `<div class="feature-item"><strong>${property.property_type}</strong><span>Type</span></div>` : ''}
                    </div>
                    
                    ${description ? `<p class="property-description">${description}</p>` : ''}
                    
                    ${amenities.length > 0 ? `
                    <div class="property-amenities">
                        <strong class="amenities-label">Amenities:</strong>
                        <ul class="amenities-list">
                            ${amenities.slice(0, 3).map(amenity => `<li>✓ ${amenity}</li>`).join('')}
                            ${amenities.length > 3 ? `<li>+ ${amenities.length - 3} more</li>` : ''}
                        </ul>
                    </div>
                    ` : ''}
                    
                    ${year ? `<p class="property-year">${year}</p>` : ''}
                    
                    <div class="property-footer">
                        <p class="property-price">${formatPrice(property.price)}</p>
                        <a href="/property-detail.html?id=${property.id}" class="view-btn">View Details</a>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
        
    } catch (error) {
        console.error('Error loading featured properties:', error);
    }
}

async function loadTestimonials() {
    try {
        const container = document.getElementById('testimonials-list');
        const testimonials = await TestimonialAPI.getFeaturedTestimonials(6);
        
        if (testimonials.length === 0) {
            container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No testimonials yet.</p>';
            return;
        }
        
        testimonials.forEach(testimonial => {
            const card = document.createElement('div');
            card.className = 'testimonial-card';
            card.innerHTML = `
                <img src="${testimonial.testimonial_image_url || '/assets/default-avatar.jpg'}" alt="${testimonial.client_name}" class="testimonial-avatar">
                <div class="testimonial-content">
                    <p class="testimonial-text">"${testimonial.comment}"</p>
                    <h4 class="testimonial-name">${testimonial.client_name}</h4>
                    <div class="testimonial-rating">
                        ${Array(testimonial.rating).fill().map(() => '★').join('')}
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
        
    } catch (error) {
        console.error('Error loading testimonials:', error);
    }
}

function setupContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            message: formData.get('message'),
            property_id: null
        };
        
        try {
            await InquiryAPI.createInquiry(data);
            alert('Thank you! We will contact you soon.');
            form.reset();
            document.getElementById('contact-modal').close();
        } catch (error) {
            alert('Error submitting form. Please try again.');
            console.error('Error:', error);
        }
    });
}

function setupMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.querySelector('.nav-menu');
    
    if (!btn) return;
    
    btn.addEventListener('click', () => {
        menu.classList.toggle('active');
        btn.classList.toggle('active');
    });
}

// Smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
