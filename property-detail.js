// Property Detail Page Logic
import { PropertyAPI, InquiryAPI, AgentAPI } from './api.js';
import { formatPrice, getQueryParam } from './utils.js';
import { SEO } from './seo.js';

const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';
const WHATSAPP_BUSINESS_NUMBER = '+1234567890';

let currentProperty = null;

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const propertyId = getQueryParam('id');
        if (!propertyId) {
            window.location.href = '/pages/properties.html';
            return;
        }
        
        currentProperty = await PropertyAPI.getProperty(propertyId);
        renderProperty();
        setupEventListeners();
        initializeMap();
        
    } catch (error) {
        console.error('Error loading property:', error);
        document.querySelector('.property-detail').innerHTML = 
            '<p style="text-align: center; padding: 40px;">Property not found.</p>';
    }
});

function renderProperty() {
    if (!currentProperty) return;
    
    // Set SEO
    SEO.setPropertyMeta(currentProperty);
    
    // Title and location
    document.getElementById('property-title').textContent = currentProperty.title;
    document.getElementById('property-location').textContent = currentProperty.location;
    document.getElementById('property-price').textContent = formatPrice(currentProperty.price);
    document.getElementById('property-desc').textContent = currentProperty.description;
    
    // Meta information
    if (currentProperty.bedrooms) {
        document.getElementById('bedrooms-meta').innerHTML = 
            `<strong>${currentProperty.bedrooms}</strong> <span>Bedrooms</span>`;
    }
    if (currentProperty.bathrooms) {
        document.getElementById('bathrooms-meta').innerHTML = 
            `<strong>${currentProperty.bathrooms}</strong> <span>Bathrooms</span>`;
    }
    if (currentProperty.size) {
        document.getElementById('size-meta').innerHTML = 
            `<strong>${currentProperty.size}</strong> <span>${currentProperty.size_unit}</span>`;
    }
    if (currentProperty.property_type) {
        document.getElementById('type-meta').innerHTML = 
            `<strong>${currentProperty.property_type}</strong> <span>Type</span>`;
    }
    
    // Gallery
    const thumbnails = document.getElementById('thumbnails');
    if (currentProperty.property_images && currentProperty.property_images.length > 0) {
        const mainImage = currentProperty.property_images[0];
        document.getElementById('main-image').src = mainImage.image_url;
        
        thumbnails.innerHTML = currentProperty.property_images.map(img => `
            <img src="${img.image_url}" alt="Thumbnail" 
                 onclick="document.getElementById('main-image').src = '${img.image_url}'">
        `).join('');
    }
    
    // Agent information
    if (currentProperty.agents) {
        const agent = currentProperty.agents;
        document.getElementById('agent-section').innerHTML = `
            <div class="agent-card">
                ${agent.photo_url ? `<img src="${agent.photo_url}" alt="${agent.name}" class="agent-photo">` : ''}
                <div class="agent-info">
                    <h4>${agent.name}</h4>
                    ${agent.position ? `<p class="agent-position">${agent.position}</p>` : ''}
                    ${agent.phone ? `<a href="tel:${agent.phone}" class="agent-link">📞 ${agent.phone}</a>` : ''}
                    ${agent.email ? `<a href="mailto:${agent.email}" class="agent-link">✉️ ${agent.email}</a>` : ''}
                    ${agent.whatsapp ? `<a href="https://wa.me/${agent.whatsapp}" class="agent-link" target="_blank">💬 WhatsApp</a>` : ''}
                </div>
            </div>
        `;
    }
    
    // Mobile menu
    document.getElementById('mobile-menu-btn').addEventListener('click', function() {
        document.querySelector('.nav-menu').classList.toggle('active');
        this.classList.toggle('active');
    });
}

function setupEventListeners() {
    // WhatsApp button
    document.getElementById('whatsapp-btn').addEventListener('click', () => {
        const message = `Hello, I am interested in ${currentProperty.title}. Price: ${formatPrice(currentProperty.price)}`;
        const encoded = encodeURIComponent(message);
        window.open(`https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encoded}`, '_blank');
    });
    
    // Inquiry form
    document.getElementById('inquiry-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        try {
            await InquiryAPI.createInquiry({
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                message: formData.get('message'),
                property_id: currentProperty.id
            });
            alert('Thank you! Your inquiry has been submitted. We will contact you soon.');
            e.target.reset();
        } catch (error) {
            alert('Error submitting inquiry. Please try again.');
            console.error('Error:', error);
        }
    });
    
    // Inquiry button
    document.getElementById('inquiry-btn').addEventListener('click', () => {
        document.querySelector('.inquiry-form-section').scrollIntoView({ behavior: 'smooth' });
    });
}

function initializeMap() {
    if (!currentProperty.latitude || !currentProperty.longitude) return;
    
    const mapHtml = `
        <h3>Property Location</h3>
        <div id="map" style="width: 100%; height: 400px; border-radius: 4px; margin-top: 1rem;"></div>
    `;
    
    document.getElementById('map-section').innerHTML = mapHtml;
    
    // Load Google Maps
    if (document.querySelector('script[src*="maps.googleapis.com"]')) {
        initMap();
    } else {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}`;
        script.async = true;
        script.defer = true;
        script.onload = initMap;
        document.head.appendChild(script);
    }
}

function initMap() {
    const map = new google.maps.Map(document.getElementById('map'), {
        zoom: 15,
        center: {
            lat: parseFloat(currentProperty.latitude),
            lng: parseFloat(currentProperty.longitude)
        }
    });
    
    new google.maps.Marker({
        position: {
            lat: parseFloat(currentProperty.latitude),
            lng: parseFloat(currentProperty.longitude)
        },
        map: map,
        title: currentProperty.title
    });
}
