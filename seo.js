// SEO Meta Tags Manager
export class SEO {
    static setMetaTags(config) {
        // Title
        if (config.title) {
            document.title = config.title;
        }

        // Description
        this.setMeta('description', config.description);

        // Open Graph
        this.setMeta('og:title', config.title, 'property');
        this.setMeta('og:description', config.description, 'property');
        this.setMeta('og:image', config.image, 'property');
        this.setMeta('og:url', config.url, 'property');
        this.setMeta('og:type', 'website', 'property');

        // Twitter Card
        this.setMeta('twitter:card', 'summary_large_image', 'name');
        this.setMeta('twitter:title', config.title, 'name');
        this.setMeta('twitter:description', config.description, 'name');
        this.setMeta('twitter:image', config.image, 'name');

        // Structured Data
        if (config.structured) {
            this.setStructuredData(config.structured);
        }
    }

    static setMeta(name, content, attribute = 'name') {
        let element = document.querySelector(`meta[${attribute}="${name}"]`);
        if (!element) {
            element = document.createElement('meta');
            element.setAttribute(attribute, name);
            document.head.appendChild(element);
        }
        element.setAttribute('content', content);
    }

    static setStructuredData(data) {
        let script = document.getElementById('structured-data');
        if (!script) {
            script = document.createElement('script');
            script.id = 'structured-data';
            script.type = 'application/ld+json';
            document.head.appendChild(script);
        }
        script.textContent = JSON.stringify(data);
    }

    static setPropertyMeta(property) {
        const url = `${window.location.origin}/pages/property-detail.html?id=${property.id}`;
        const primaryImage = property.property_images?.[0]?.image_url || '/assets/placeholder.jpg';

        const structured = {
            '@context': 'https://schema.org',
            '@type': 'RealEstateProperty',
            name: property.title,
            description: property.description,
            price: property.price,
            priceCurrency: 'USD',
            url: url,
            image: primaryImage,
            address: {
                '@type': 'PostalAddress',
                streetAddress: property.address,
                addressRegion: property.location
            },
            numberOfRooms: property.bedrooms,
            numberOfBathroomsUnitComplete: property.bathrooms,
            floorSize: {
                '@type': 'QuantitativeValue',
                value: property.size,
                unitCode: property.size_unit
            },
            propertyType: property.property_type,
            availability: property.status === 'Available' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
        };

        this.setMetaTags({
            title: `${property.title} - Think-Tank Properties`,
            description: property.description.substring(0, 160),
            image: primaryImage,
            url: url,
            structured: structured
        });
    }
}

export default SEO;
