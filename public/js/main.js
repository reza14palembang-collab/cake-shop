// Mobile Navigation
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
            navMenu.classList.remove('active');
        }
    });
});

// Promo Popup
window.addEventListener('load', () => {
    setTimeout(() => {
        const popup = document.getElementById('promo-popup');
        popup.style.display = 'flex';
    }, 2000);
});

document.querySelector('.close-popup').addEventListener('click', () => {
    document.getElementById('promo-popup').style.display = 'none';
});

// Hero Slider
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    slides[index].classList.add('active');
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
}

setInterval(nextSlide, 4000);

// Load Products
async function loadProducts() {
    try {
        const response = await fetch('/products');
        const products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

function displayProducts(products) {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';

    products.forEach(product => {
        const productCard = createProductCard(product);
        grid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card animate-slide-up';
    
    const imageUrl = `${product.image}?v=${product.updatedAt}`;
    
    card.innerHTML = `
        <img src="${imageUrl}" alt="${product.name}" class="product-image">
        <div class="product-content">
            <div class="product-header">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">Rp ${product.price.toLocaleString()}</p>
            </div>
            <p class="product-description">${product.description}</p>
            <div class="product-footer">
                <div>
                    ${product.isBestSeller ? '<span class="best-seller-badge">⭐ Best Seller</span>' : ''}
                    <div class="favorite-count">
                        <span>❤️</span>
                        <span>${product.favoriteCount}</span>
                    </div>
                </div>
                <a href="https://wa.me/6288286558593?text=Saya%20ingin%20pesan%20${encodeURIComponent(product.name)}" 
                   class="order-button" target="_blank">
                    📱 Pesan via WhatsApp
                </a>
            </div>
        </div>
    `;
    
    return card;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});