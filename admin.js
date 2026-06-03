// Admin Dashboard Logic
import { AuthAPI } from './auth.js';
import { PropertyAPI, InquiryAPI, AgentAPI, TestimonialAPI, AdminAPI } from './api.js';
import { formatPrice, getQueryParam } from './utils.js';

let currentUser = null;
let editingPropertyId = null;
let editingAgentId = null;
let editingTestimonialId = null;

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Check auth
        const user = await AuthAPI.getCurrentUser();
        if (user) {
            const isAdmin = await AuthAPI.isAdmin(user.id);
            if (isAdmin) {
                currentUser = user;
                showAdminPanel();
                loadDashboard();
            } else {
                showLoginForm();
            }
        } else {
            showLoginForm();
        }
    } catch (error) {
        console.error('Error checking auth:', error);
        showLoginForm();
    }
    
    setupEventListeners();
});

function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', handleNavigation);
    });
    
    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Forms
    document.getElementById('property-form')?.addEventListener('submit', handlePropertySubmit);
    document.getElementById('agent-form')?.addEventListener('submit', handleAgentSubmit);
    document.getElementById('testimonial-form')?.addEventListener('submit', handleTestimonialSubmit);
}

async function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
        await AuthAPI.login(formData.get('email'), formData.get('password'));
        const user = await AuthAPI.getCurrentUser();
        const isAdmin = await AuthAPI.isAdmin(user.id);
        
        if (isAdmin) {
            currentUser = user;
            showAdminPanel();
            loadDashboard();
        } else {
            alert('You do not have admin access.');
        }
    } catch (error) {
        alert('Login failed. Please check your credentials.');
        console.error('Login error:', error);
    }
}

async function handleLogout() {
    try {
        await AuthAPI.logout();
        currentUser = null;
        showLoginForm();
    } catch (error) {
        console.error('Logout error:', error);
    }
}

function showLoginForm() {
    document.getElementById('auth-section').style.display = 'block';
    document.getElementById('dashboard-section').style.display = 'none';
    document.getElementById('properties-section').style.display = 'none';
    document.getElementById('inquiries-section').style.display = 'none';
    document.getElementById('agents-section').style.display = 'none';
    document.getElementById('testimonials-section').style.display = 'none';
    document.querySelector('.admin-sidebar').style.display = 'none';
}

function showAdminPanel() {
    document.getElementById('auth-section').style.display = 'none';
    document.querySelector('.admin-sidebar').style.display = 'flex';
}

async function handleNavigation(e) {
    const page = e.target.dataset.page;
    
    // Update active button
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    // Hide all sections
    document.getElementById('dashboard-section').style.display = 'none';
    document.getElementById('properties-section').style.display = 'none';
    document.getElementById('inquiries-section').style.display = 'none';
    document.getElementById('agents-section').style.display = 'none';
    document.getElementById('testimonials-section').style.display = 'none';
    
    // Show selected section
    switch(page) {
        case 'dashboard':
            document.getElementById('dashboard-section').style.display = 'block';
            loadDashboard();
            break;
        case 'properties':
            document.getElementById('properties-section').style.display = 'block';
            loadProperties();
            break;
        case 'inquiries':
            document.getElementById('inquiries-section').style.display = 'block';
            loadInquiries();
            break;
        case 'agents':
            document.getElementById('agents-section').style.display = 'block';
            loadAgents();
            break;
        case 'testimonials':
            document.getElementById('testimonials-section').style.display = 'block';
            loadTestimonials();
            break;
    }
}

async function loadDashboard() {
    try {
        const properties = await PropertyAPI.getProperties();
        const inquiries = await InquiryAPI.getInquiries();
        const agents = await AgentAPI.getAgents();
        const testimonials = await TestimonialAPI.getTestimonials();
        
        document.getElementById('total-properties').textContent = properties.length;
        document.getElementById('new-inquiries').textContent = inquiries.filter(i => i.status === 'New').length;
        document.getElementById('total-agents').textContent = agents.length;
        document.getElementById('total-testimonials').textContent = testimonials.length;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

async function loadProperties() {
    try {
        const properties = await PropertyAPI.getProperties();
        const html = `
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Location</th>
                        <th>Price</th>
                        <th>Type</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${properties.map(p => `
                        <tr>
                            <td>${p.title}</td>
                            <td>${p.location}</td>
                            <td>${formatPrice(p.price)}</td>
                            <td>${p.property_type}</td>
                            <td>
                                <div class="action-buttons">
                                    <button class="btn btn-small" onclick="editProperty('${p.id}')">Edit</button>
                                    <button class="btn btn-small btn-danger" onclick="deleteProperty('${p.id}')">Delete</button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        document.getElementById('properties-list').innerHTML = html;
    } catch (error) {
        console.error('Error loading properties:', error);
    }
}

async function loadInquiries() {
    try {
        const inquiries = await InquiryAPI.getInquiries();
        const html = `
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${inquiries.map(i => `
                        <tr>
                            <td>${i.name}</td>
                            <td>${i.email}</td>
                            <td>${i.phone || 'N/A'}</td>
                            <td>${i.status}</td>
                            <td>${new Date(i.created_at).toLocaleDateString()}</td>
                            <td>
                                <button class="btn btn-small btn-danger" onclick="deleteInquiry('${i.id}')">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        document.getElementById('inquiries-list').innerHTML = html;
    } catch (error) {
        console.error('Error loading inquiries:', error);
    }
}

async function loadAgents() {
    try {
        const agents = await AgentAPI.getAgents();
        const html = `
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Position</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${agents.map(a => `
                        <tr>
                            <td>${a.name}</td>
                            <td>${a.email || 'N/A'}</td>
                            <td>${a.phone || 'N/A'}</td>
                            <td>${a.position || 'N/A'}</td>
                            <td>
                                <div class="action-buttons">
                                    <button class="btn btn-small" onclick="editAgent('${a.id}')">Edit</button>
                                    <button class="btn btn-small btn-danger" onclick="deleteAgent('${a.id}')">Delete</button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        document.getElementById('agents-list').innerHTML = html;
    } catch (error) {
        console.error('Error loading agents:', error);
    }
}

async function loadTestimonials() {
    try {
        const testimonials = await TestimonialAPI.getTestimonials();
        const html = `
            <table>
                <thead>
                    <tr>
                        <th>Client</th>
                        <th>Rating</th>
                        <th>Comment</th>
                        <th>Featured</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${testimonials.map(t => `
                        <tr>
                            <td>${t.client_name}</td>
                            <td>${'★'.repeat(t.rating)}</td>
                            <td>${t.comment.substring(0, 50)}...</td>
                            <td>${t.featured ? '✓' : '✗'}</td>
                            <td>
                                <div class="action-buttons">
                                    <button class="btn btn-small" onclick="editTestimonial('${t.id}')">Edit</button>
                                    <button class="btn btn-small btn-danger" onclick="deleteTestimonial('${t.id}')">Delete</button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        document.getElementById('testimonials-list').innerHTML = html;
    } catch (error) {
        console.error('Error loading testimonials:', error);
    }
}

// Property functions
window.showPropertyForm = () => {
    editingPropertyId = null;
    document.getElementById('property-form').reset();
    document.getElementById('property-form').style.display = 'flex';
};

window.hidePropertyForm = () => {
    document.getElementById('property-form').style.display = 'none';
};

async function handlePropertySubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const propertyData = {
        title: formData.get('title'),
        location: formData.get('location'),
        property_type: formData.get('property_type'),
        price: parseInt(formData.get('price')),
        bedrooms: parseInt(formData.get('bedrooms')) || null,
        bathrooms: parseInt(formData.get('bathrooms')) || null,
        size: parseFloat(formData.get('size')) || null,
        address: formData.get('address'),
        latitude: parseFloat(formData.get('latitude')) || null,
        longitude: parseFloat(formData.get('longitude')) || null,
        description: formData.get('description'),
        featured: formData.get('featured') === 'on',
        status: 'Available'
    };
    
    try {
        if (editingPropertyId) {
            await PropertyAPI.updateProperty(editingPropertyId, propertyData);
            alert('Property updated successfully');
        } else {
            await PropertyAPI.createProperty(propertyData);
            alert('Property created successfully');
        }
        window.hidePropertyForm();
        loadProperties();
    } catch (error) {
        alert('Error saving property: ' + error.message);
        console.error('Error:', error);
    }
}

window.deleteProperty = async (id) => {
    if (confirm('Are you sure you want to delete this property?')) {
        try {
            await PropertyAPI.deleteProperty(id);
            loadProperties();
        } catch (error) {
            alert('Error deleting property');
            console.error('Error:', error);
        }
    }
};

// Agent functions
window.showAgentForm = () => {
    editingAgentId = null;
    document.getElementById('agent-form').reset();
    document.getElementById('agent-form').style.display = 'flex';
};

window.hideAgentForm = () => {
    document.getElementById('agent-form').style.display = 'none';
};

async function handleAgentSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const agentData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        whatsapp: formData.get('whatsapp'),
        position: formData.get('position'),
        bio: formData.get('bio')
    };
    
    try {
        if (editingAgentId) {
            await AgentAPI.updateAgent(editingAgentId, agentData);
            alert('Agent updated successfully');
        } else {
            await AgentAPI.createAgent(agentData);
            alert('Agent created successfully');
        }
        window.hideAgentForm();
        loadAgents();
    } catch (error) {
        alert('Error saving agent: ' + error.message);
    }
}

window.deleteAgent = async (id) => {
    if (confirm('Are you sure?')) {
        try {
            await AgentAPI.deleteAgent(id);
            loadAgents();
        } catch (error) {
            alert('Error deleting agent');
        }
    }
};

// Testimonial functions
window.showTestimonialForm = () => {
    editingTestimonialId = null;
    document.getElementById('testimonial-form').reset();
    document.getElementById('testimonial-form').style.display = 'flex';
};

window.hideTestimonialForm = () => {
    document.getElementById('testimonial-form').style.display = 'none';
};

async function handleTestimonialSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const testimonialData = {
        client_name: formData.get('client_name'),
        comment: formData.get('comment'),
        rating: parseInt(formData.get('rating')),
        featured: formData.get('featured') === 'on'
    };
    
    try {
        if (editingTestimonialId) {
            await TestimonialAPI.updateTestimonial(editingTestimonialId, testimonialData);
            alert('Testimonial updated successfully');
        } else {
            await TestimonialAPI.createTestimonial(testimonialData);
            alert('Testimonial created successfully');
        }
        window.hideTestimonialForm();
        loadTestimonials();
    } catch (error) {
        alert('Error saving testimonial: ' + error.message);
    }
}

window.deleteTestimonial = async (id) => {
    if (confirm('Are you sure?')) {
        try {
            await TestimonialAPI.deleteTestimonial(id);
            loadTestimonials();
        } catch (error) {
            alert('Error deleting testimonial');
        }
    }
};

window.deleteInquiry = async (id) => {
    if (confirm('Are you sure?')) {
        try {
            await InquiryAPI.deleteInquiry(id);
            loadInquiries();
        } catch (error) {
            alert('Error deleting inquiry');
        }
    }
};
