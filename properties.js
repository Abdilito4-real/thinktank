// Properties Page Logic
import { PropertyAPI, InquiryAPI } from './api.js';
import { formatPrice, debounce, getQueryParam } from './utils.js';
import { SEO } from './seo.js';

let allProperties = [];
let filteredProperties = [];

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Load all properties
        await loadProperties();
        
        // Setup event listeners
        setupEventListeners();
        
        // Set page meta
        SEO.setMetaTags({
            title: 'Properties - Think-Tank Properties',
            description: 'Browse our collection of premium properties. Residential, commercial, and investment properties available.',
            url: window.location.href
        });
        
    } catch (error) {
        console.error('Error loading properties:', error);
    }
});

async function loadProperties() {
    try {
        allProperties = await PropertyAPI.getProperties();
        filteredProperties = [...allProperties];
        renderProperties();
    } catch (error) {
        console.error('Error loading properties:', error);
        document.getElementById('properties-list').innerHTML = 
            '<p style="grid-column: 1/-1; text-align: center;">Error loading properties. Please try again.</p>';
    }
}

function setupEventListeners() {
    // Search
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    searchBtn.addEventListener('click', () => {
        applyFilters();
    });
    
    searchInput.addEventListener('keyup', debounce(() => {
        applyFilters();
    }, 300));
    
    // Filters
    document.getElementById('type-filter').addEventListener('change', applyFilters);
    document.getElementById('bedrooms-filter').addEventListener('change', applyFilters);
    document.getElementById('location-filter').addEventListener('keyup', debounce(applyFilters, 300));
    document.getElementById('min-price').addEventListener('change', applyFilters);
    document.getElementById('max-price').addEventListener('change', applyFilters);
    
    // Contact form
    document.getElementById('contact-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        try {
            await InquiryAPI.createInquiry({
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                message: formData.get('message'),
                property_id: null
            });
            alert('Thank you! We will contact you soon.');
            e.target.reset();
            document.getElementById('contact-modal').close();
        } catch (error) {
            alert('Error submitting form. Please try again.');
        }
    });
    
    // Mobile menu
    document.getElementById('mobile-menu-btn').addEventListener('click', function() {
        document.querySelector('.nav-menu').classList.toggle('active');
        this.classList.toggle('active');
    });
}

function applyFilters() {
    const search = document.getElementById('search-input').value.toLowerCase();
    const type = document.getElementById('type-filter').value;
    const bedrooms = document.getElementById('bedrooms-filter').value;
    const location = document.getElementById('location-filter').value.toLowerCase();
    const minPrice = parseInt(document.getElementById('min-price').value) || 0;
    const maxPrice = parseInt(document.getElementById('max-price').value) || Infinity;
    
    filteredProperties = allProperties.filter(property => {
        const matchesSearch = !search || 
            property.title.toLowerCase().includes(search) ||
            property.description.toLowerCase().includes(search);
        
        const matchesType = !type || property.property_type === type;
        const matchesBedrooms = !bedrooms || property.bedrooms == bedrooms;
        const matchesLocation = !location || property.location.toLowerCase().includes(location);
        const matchesPrice = property.price >= minPrice && property.price <= maxPrice;
        
        return matchesSearch && matchesType && matchesBedrooms && matchesLocation && matchesPrice;
    });
    
    renderProperties();
}

function renderProperties() {
    const container = document.getElementById('properties-list');
    
    if (filteredProperties.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No properties found matching your criteria.</p>';
        return;
    }
    
    container.innerHTML = filteredProperties.map(property => {
        const description = property.description ? property.description.substring(0, 120) + '...' : '';
        const amenities = property.amenities ? (Array.isArray(property.amenities) ? property.amenities : JSON.parse(property.amenities || '[]')) : [];
        const year = property.year_built ? `Built ${property.year_built}` : '';
        
        return `
        <div class="property-card">
            <div class="property-image">
                <img src="${property.property_images?.[0]?.image_url || '/assets/placeholder.jpg'}" 
                     alt="${property.title}">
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
        </div>
        `;
    }).join('');
}
