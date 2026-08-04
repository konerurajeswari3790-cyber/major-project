// State management
let cart = JSON.parse(localStorage.getItem('aura_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('aura_wishlist')) || [];
let orders = JSON.parse(localStorage.getItem('aura_orders')) || [];
let currentHeroSlide = 0;
let heroInterval;

let filters = {
  categories: [],
  minPrice: null,
  maxPrice: null,
  minRating: null,
  search: ''
};

let activeProduct = null;
let activeDetailTab = 'desc';
let activeCheckoutStep = 'shipping';
let isCouponApplied = false;
let couponDiscount = 0;
let appliedCouponCode = '';

// Seed authentication database in local storage
let users = JSON.parse(localStorage.getItem('aura_users')) || [];
if (users.length === 0) {
  users = [
    { name: "Aura Admin", username: "admin", email: "admin@aura.com", password: "admin123", role: "admin" },
    { name: "John Doe", username: "johndoe", email: "john@example.com", password: "user123", role: "user", phone: "+1 (555) 123-4567", address: "123 Aura Lane, San Francisco, CA 94103" }
  ];
  localStorage.setItem('aura_users', JSON.stringify(users));
}
let currentUser = JSON.parse(localStorage.getItem('aura_currentUser')) || null;

// Fallback SVGs for Products (displayed when mock images are missing)
const SVG_FALLBACKS = {
  1: `<svg class="fallback-svg" viewBox="0 0 100 100" width="120" height="120" fill="none" stroke="currentColor" stroke-width="2.5">
        <circle cx="50" cy="50" r="45" stroke-dasharray="5 5" opacity="0.1" />
        <path d="M30 45c0-10 10-18 20-18s20 8 20 18v20c0 3-2 5-5 5h-2c-3 0-5-2-5-5V50c0-3 2-5 5-5h2M30 45v20c0 3 2 5 5 5h2c3 0 5-2 5-5V50c0-3-2-5-5-5h-2" stroke="var(--accent-primary)" fill="rgba(99, 102, 241, 0.15)"/>
        <path d="M50 27V20" stroke="var(--accent-secondary)"/>
      </svg>`,
  2: `<svg class="fallback-svg" viewBox="0 0 100 100" width="120" height="120" fill="none" stroke="currentColor" stroke-width="2.5">
        <rect x="38" y="10" width="24" height="80" rx="4" fill="rgba(168, 85, 247, 0.1)" stroke="var(--accent-secondary)" />
        <circle cx="50" cy="50" r="24" fill="var(--bg-secondary)" stroke="var(--accent-primary)" />
        <circle cx="50" cy="50" r="20" opacity="0.3" stroke="var(--text-secondary)" />
        <path d="M50 38v12h8" stroke="var(--accent-secondary)" stroke-linecap="round"/>
      </svg>`,
  3: `<svg class="fallback-svg" viewBox="0 0 100 100" width="120" height="120" fill="none" stroke="currentColor" stroke-width="2.5">
        <rect x="15" y="30" width="70" height="40" rx="6" fill="rgba(99, 102, 241, 0.1)" stroke="var(--accent-primary)" />
        <path d="M22 38h4v4h-4zm10 0h4v4h-4zm10 0h4v4h-4zm10 0h4v4h-4zm10 0h4v4h-4zm10 0h4v4h-4z" stroke="var(--accent-secondary)"/>
        <path d="M22 48h4v4h-4zm10 0h4v4h-4zm10 0h20v4H42zm24 0h4v4h-4zm10 0h4v4h-4z" stroke="var(--accent-secondary)"/>
        <path d="M25 58h50" stroke="var(--text-secondary)"/>
      </svg>`,
  4: `<svg class="fallback-svg" viewBox="0 0 100 100" width="120" height="120" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M35 20h30v25H35z" fill="rgba(168, 85, 247, 0.1)" stroke="var(--accent-secondary)"/>
        <path d="M30 45h40v8H30zm10 53V53m20 0v47M35 70h30" stroke="var(--accent-primary)"/>
        <path d="M25 40v10M75 40v10" stroke="var(--text-secondary)"/>
      </svg>`,
  5: `<svg class="fallback-svg" viewBox="0 0 100 100" width="120" height="120" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M10 25c20-8 60-8 80 0v35c-20-8-60-8-80 0Z" fill="rgba(99, 102, 241, 0.1)" stroke="var(--accent-primary)" />
        <path d="M40 60l-5 25h30l-5-25" stroke="var(--accent-secondary)" />
        <path d="M30 85h40" stroke="var(--text-secondary)" />
      </svg>`,
  6: `<svg class="fallback-svg" viewBox="0 0 100 100" width="120" height="120" fill="none" stroke="currentColor" stroke-width="2.5">
        <rect x="25" y="15" width="12" height="70" rx="3" fill="rgba(168, 85, 247, 0.1)" stroke="var(--accent-secondary)"/>
        <rect x="63" y="15" width="12" height="70" rx="3" fill="rgba(99, 102, 241, 0.1)" stroke="var(--accent-primary)"/>
        <path d="M20 85h22M58 85h22" stroke="var(--text-secondary)"/>
      </svg>`
};

// Fallback error handler for product images
window.handleImageError = function(imgElement, productId) {
  const container = imgElement.parentElement;
  if (container) {
    const fallbackHTML = SVG_FALLBACKS[productId] || `
      <svg class="fallback-svg" viewBox="0 0 100 100" width="100" height="100" fill="none" stroke="var(--text-secondary)" stroke-width="2">
        <rect x="20" y="20" width="60" height="60" rx="8" />
        <circle cx="50" cy="50" r="15" />
      </svg>`;
    container.innerHTML = fallbackHTML;
  }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderNavigation();
  renderFeaturedProducts();
  renderShopProducts();
  renderWishlist();
  renderOrders();
  updateCartBadges();
  updateWishlistBadge();
  startHeroAutoplay();
});

// Theme Management
function initTheme() {
  const activeTheme = localStorage.getItem('aura_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', activeTheme);
  
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');
  
  if (activeTheme === 'light') {
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  } else {
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  }
}

window.toggleTheme = function() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', nextTheme);
  localStorage.setItem('aura_theme', nextTheme);
  
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');
  
  if (nextTheme === 'light') {
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  } else {
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  }
};

// Hero Slider Controls
function startHeroAutoplay() {
  heroInterval = setInterval(() => {
    setHeroSlide((currentHeroSlide + 1) % 2);
  }, 6000);
}

window.setHeroSlide = function(index) {
  currentHeroSlide = index;
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  
  slides.forEach((slide, idx) => {
    if (idx === index) {
      slide.classList.add('active');
      dots[idx].classList.add('active');
    } else {
      slide.classList.remove('active');
      dots[idx].classList.remove('active');
    }
  });
  
  // Reset timer on manual click
  clearInterval(heroInterval);
  startHeroAutoplay();
};

// Routing / Navigation
window.navigateTo = function(pageId) {
  // Update links style
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    if (link.id === `link-${pageId}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Toggle pages visual
  const sections = document.querySelectorAll('.page-section');
  sections.forEach(sec => {
    if (sec.id === `${pageId}-page`) {
      sec.classList.add('active');
    } else {
      sec.classList.remove('active');
    }
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Dynamic Header Navigation
function renderNavigation() {
  const navContainer = document.getElementById('main-navigation');
  if (!navContainer) return;

  const navWishlistBtn = document.getElementById('nav-wishlist-btn');
  const navCartBtn = document.getElementById('nav-cart-btn');

  if (currentUser && currentUser.role === 'admin') {
    navContainer.innerHTML = `
      <a href="#" class="nav-link" id="link-admin-dashboard" onclick="navigateTo('admin-dashboard')">Dashboard</a>
      <a href="#" class="nav-link" id="link-admin-add-product" onclick="navigateTo('admin-add-product')">Add Product</a>
      <a href="#" class="nav-link" id="link-admin-orders" onclick="navigateTo('admin-orders')">View Orders</a>
      <a href="#" class="nav-link" id="link-admin-customers" onclick="navigateTo('admin-customers')">View Customers</a>
      <a href="#" class="nav-link" onclick="handleLogout(event)">Logout</a>
    `;
    if (navWishlistBtn) navWishlistBtn.style.display = 'none';
    if (navCartBtn) navCartBtn.style.display = 'none';
  } else if (currentUser) {
    navContainer.innerHTML = `
      <a href="#" class="nav-link active" id="link-home" onclick="navigateTo('home')">Home</a>
      <a href="#" class="nav-link" id="link-shop" onclick="navigateTo('shop')">Shop</a>
      <a href="#" class="nav-link" id="link-wishlist" onclick="navigateTo('wishlist')">Wishlist</a>
      <a href="#" class="nav-link" id="link-orders" onclick="navigateTo('orders')">Orders</a>
      <span class="nav-welcome" style="font-weight: 700; color: var(--accent-primary); margin-left: 1.5rem; font-size: 0.9rem; align-self: center;">Hi, ${currentUser.name.split(' ')[0]}</span>
      <a href="#" class="nav-link" onclick="handleLogout(event)">Logout</a>
    `;
    if (navWishlistBtn) navWishlistBtn.style.display = 'flex';
    if (navCartBtn) navCartBtn.style.display = 'flex';
  } else {
    navContainer.innerHTML = `
      <a href="#" class="nav-link active" id="link-home" onclick="navigateTo('home')">Home</a>
      <a href="#" class="nav-link" id="link-shop" onclick="navigateTo('shop')">Shop</a>
      <a href="#" class="nav-link" id="link-auth" onclick="navigateTo('auth')">Login / Register</a>
    `;
    if (navWishlistBtn) navWishlistBtn.style.display = 'flex';
    if (navCartBtn) navCartBtn.style.display = 'flex';
  }

  // Highlight active link manually
  const activeSection = document.querySelector('.page-section.active');
  if (activeSection) {
    const pageId = activeSection.id.replace('-page', '');
    const activeLink = document.getElementById(`link-${pageId}`);
    if (activeLink) {
      document.querySelectorAll('.nav-menu .nav-link').forEach(link => link.classList.remove('active'));
      activeLink.classList.add('active');
    }
  }
}

// Global Routing & Session Guards
window.navigateTo = function(pageId) {
  // Authentication route guard
  if ((pageId === 'wishlist' || pageId === 'orders') && !currentUser) {
    alert('Please log in or register to view this page.');
    pageId = 'auth';
  }

  // Admin routing logic triggers dashboard refreshes
  if (currentUser && currentUser.role === 'admin') {
    if (!pageId.startsWith('admin-')) {
      pageId = 'admin-dashboard'; // Admins are restricted to admin panels
    }
    if (pageId === 'admin-dashboard') renderAdminDashboard();
    if (pageId === 'admin-orders') renderAdminOrders();
    if (pageId === 'admin-customers') renderAdminCustomers();
  }

  // Update links style
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    if (link.id === `link-${pageId}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Toggle pages visual
  const sections = document.querySelectorAll('.page-section');
  sections.forEach(sec => {
    if (sec.id === `${pageId}-page`) {
      sec.classList.add('active');
    } else {
      sec.classList.remove('active');
    }
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.navigateToShopWithFilter = function(category) {
  // Clear checkboxes in sidebar
  const checkboxes = document.querySelectorAll('.shop-sidebar input[type="checkbox"]');
  checkboxes.forEach(box => {
    box.checked = (box.value === category);
  });
  
  // Set state
  filters.categories = [category];
  filters.minPrice = null;
  filters.maxPrice = null;
  filters.minRating = null;
  
  // Sync inputs
  document.getElementById('price-min').value = '';
  document.getElementById('price-max').value = '';
  
  renderShopProducts();
  navigateTo('shop');
};

// Search Control
window.handleSearch = function(event) {
  filters.search = event.target.value.toLowerCase().trim();
  renderShopProducts();
  if (document.querySelector('.page-section.active').id !== 'shop-page') {
    navigateTo('shop');
  }
};

// Filter Functions
window.toggleCategoryFilter = function(event) {
  const category = event.target.value;
  if (event.target.checked) {
    filters.categories.push(category);
  } else {
    filters.categories = filters.categories.filter(c => c !== category);
  }
  renderShopProducts();
};

window.handlePriceRangeChange = function() {
  const minVal = parseFloat(document.getElementById('price-min').value);
  const maxVal = parseFloat(document.getElementById('price-max').value);
  filters.minPrice = isNaN(minVal) ? null : minVal;
  filters.maxPrice = isNaN(maxVal) ? null : maxVal;
  renderShopProducts();
};

window.toggleRatingFilter = function(event) {
  const rating = parseFloat(event.target.value);
  if (event.target.checked) {
    filters.minRating = rating; // Only support one rating checkbox active for clarity
    // Uncheck other rating checkboxes
    const ratingCheckboxes = document.querySelectorAll('.filter-group:nth-child(3) input[type="checkbox"]');
    ratingCheckboxes.forEach(box => {
      if (parseFloat(box.value) !== rating) box.checked = false;
    });
  } else {
    filters.minRating = null;
  }
  renderShopProducts();
};

window.handleSortChange = function(event) {
  renderShopProducts();
};

window.clearAllFilters = function() {
  filters = {
    categories: [],
    minPrice: null,
    maxPrice: null,
    minRating: null,
    search: ''
  };
  
  // Reset all DOM inputs
  document.getElementById('global-search').value = '';
  document.getElementById('price-min').value = '';
  document.getElementById('price-max').value = '';
  document.getElementById('sort-selector').value = 'default';
  
  const checkboxes = document.querySelectorAll('.shop-sidebar input[type="checkbox"]');
  checkboxes.forEach(box => box.checked = false);
  
  renderShopProducts();
};

// Cart drawer functions
window.toggleCartDrawer = function(open) {
  const overlay = document.getElementById('cart-drawer-overlay');
  const drawer = document.querySelector('.cart-drawer');
  
  if (open) {
    overlay.classList.add('active');
    drawer.classList.add('active');
    renderCart();
  } else {
    overlay.classList.remove('active');
    drawer.classList.remove('active');
  }
};

// Product Card HTML Generator
function generateProductCardHTML(product) {
  const isSale = product.originalPrice > product.price;
  const isWishlisted = wishlist.includes(product.id);
  const discountText = isSale ? `<span class="tag-sale">Sale</span>` : '';
  const priceHTML = isSale ? `
    <span class="product-price">$${product.price}</span>
    <span class="product-old-price">$${product.originalPrice}</span>
  ` : `<span class="product-price">$${product.price}</span>`;

  return `
    <div class="product-card" id="prod-card-${product.id}">
      <div class="product-img-wrapper" onclick="openProductModal(${product.id})">
        ${discountText}
        <img src="${product.images[0]}" alt="${product.name}" onerror="handleImageError(this, ${product.id})">
      </div>
      <button class="wishlist-heart-btn ${isWishlisted ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist(${product.id})" title="Add to Wishlist">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path d="m12 21-1.45-1.3C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.2L12 21Z"/>
        </svg>
      </button>
      <div class="product-info">
        <div class="product-meta">
          <span class="category-tag" style="font-size: 0.75rem;">${product.category}</span>
          <div class="product-rating">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            <span>${product.rating}</span>
          </div>
        </div>
        <a href="#" class="product-name" onclick="event.preventDefault(); openProductModal(${product.id})">${product.name}</a>
        <div class="product-price-wrapper">
          ${priceHTML}
        </div>
        <button class="btn-primary" onclick="quickAddToCart(${product.id})">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
          </svg>
          Add to Bag
        </button>
      </div>
    </div>
  `;
}

// Render Featured list on Home Page
function renderFeaturedProducts() {
  const featuredGrid = document.getElementById('featured-products-grid');
  if (!featuredGrid) return;
  
  // Select top 3 products with rating 4.7 or above
  const featured = PRODUCTS.filter(p => p.rating >= 4.7).slice(0, 3);
  featuredGrid.innerHTML = featured.map(p => generateProductCardHTML(p)).join('');
}

// Filter and Sort Catalog list
function renderShopProducts() {
  const shopGrid = document.getElementById('shop-products-grid');
  const countLabel = document.getElementById('results-count');
  if (!shopGrid) return;

  let filtered = [...PRODUCTS];

  // Apply Search
  if (filters.search) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(filters.search) || 
      p.description.toLowerCase().includes(filters.search) ||
      p.category.toLowerCase().includes(filters.search)
    );
  }

  // Apply Categories
  if (filters.categories.length > 0) {
    filtered = filtered.filter(p => filters.categories.includes(p.category));
  }

  // Apply Price Range
  if (filters.minPrice !== null) {
    filtered = filtered.filter(p => p.price >= filters.minPrice);
  }
  if (filters.maxPrice !== null) {
    filtered = filtered.filter(p => p.price <= filters.maxPrice);
  }

  // Apply Rating
  if (filters.minRating !== null) {
    filtered = filtered.filter(p => p.rating >= filters.minRating);
  }

  // Apply Sorting
  const sortOption = document.getElementById('sort-selector').value;
  if (sortOption === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortOption === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortOption === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  countLabel.textContent = `Showing ${filtered.length} product${filtered.length === 1 ? '' : 's'}`;
  
  if (filtered.length === 0) {
    shopGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem; color: var(--text-secondary)">
        <p style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.5rem;">No products match your criteria.</p>
        <p>Try resetting filters or adjusting search queries.</p>
      </div>`;
  } else {
    shopGrid.innerHTML = filtered.map(p => generateProductCardHTML(p)).join('');
  }
}

// Render Wishlist items
function renderWishlist() {
  const grid = document.getElementById('wishlist-grid');
  if (!grid) return;

  const wishlistedItems = PRODUCTS.filter(p => wishlist.includes(p.id));

  if (wishlistedItems.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem; color: var(--text-secondary);">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 1rem; stroke: var(--text-secondary)">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>
        <p style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.5rem;">Your wishlist is empty.</p>
        <p>Items you bookmark in the shop will display here.</p>
        <button class="btn-primary" style="width: auto; padding: 0.6rem 1.5rem; margin-top: 1.5rem;" onclick="navigateTo('shop')">Explore Shop</button>
      </div>`;
  } else {
    grid.innerHTML = wishlistedItems.map(p => generateProductCardHTML(p)).join('');
  }
}

// Wishlist Logic
window.toggleWishlist = function(productId) {
  const index = wishlist.indexOf(productId);
  if (index === -1) {
    wishlist.push(productId);
  } else {
    wishlist.splice(index, 1);
  }
  
  localStorage.setItem('aura_wishlist', JSON.stringify(wishlist));
  updateWishlistBadge();
  renderWishlist();
  
  // Keep active status synced on current cards
  const cards = document.querySelectorAll(`[id="prod-card-${productId}"] .wishlist-heart-btn`);
  cards.forEach(btn => {
    btn.classList.toggle('active', wishlist.includes(productId));
  });
};

function updateWishlistBadge() {
  document.getElementById('wishlist-badge').textContent = wishlist.length;
}

// Quick Add to Cart from grid
window.quickAddToCart = function(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  
  // Default to first variant
  const defaultColor = product.variants && product.variants.colors ? product.variants.colors[0].name : 'Default';
  addToCart(productId, 1, defaultColor);
  
  // Bounce animation on cart badge
  const badge = document.getElementById('cart-badge');
  badge.style.transform = 'scale(1.4)';
  setTimeout(() => badge.style.transform = 'scale(1)', 300);
  
  toggleCartDrawer(true);
};

// Add to Cart core logic
function addToCart(productId, quantity, color) {
  const existingItem = cart.find(item => item.id === productId && item.color === color);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ id: productId, quantity, color });
  }
  
  localStorage.setItem('aura_cart', JSON.stringify(cart));
  updateCartBadges();
}

window.removeFromCart = function(productId, color) {
  cart = cart.filter(item => !(item.id === productId && item.color === color));
  localStorage.setItem('aura_cart', JSON.stringify(cart));
  updateCartBadges();
  renderCart();
};

window.updateCartQty = function(productId, color, delta) {
  const item = cart.find(i => i.id === productId && i.color === color);
  if (!item) return;
  
  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(productId, color);
  } else {
    localStorage.setItem('aura_cart', JSON.stringify(cart));
    updateCartBadges();
    renderCart();
  }
};

function updateCartBadges() {
  const totalQty = cart.reduce((acc, item) => acc + item.quantity, 0);
  document.getElementById('cart-badge').textContent = totalQty;
}

// Calculate totals and render cart drawer items
function renderCart() {
  const cartList = document.getElementById('cart-drawer-items');
  if (!cartList) return;

  if (cart.length === 0) {
    cartList.innerHTML = `
      <div class="cart-empty-message">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
        </svg>
        <p style="font-weight: 700; margin-bottom: 0.2rem;">Your cart is empty</p>
        <p style="font-size: 0.9rem;">Add awesome products from our shop!</p>
      </div>`;
    updatePricingDetails(0);
    return;
  }

  let subtotal = 0;
  cartList.innerHTML = cart.map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    if (!product) return '';
    
    const itemTotal = product.price * item.quantity;
    subtotal += itemTotal;

    return `
      <div class="cart-item">
        <div class="cart-item-img">
          <img src="${product.images[0]}" alt="${product.name}" onerror="handleImageError(this, ${product.id})">
        </div>
        <div class="cart-item-details">
          <span class="cart-item-name">${product.name}</span>
          <span class="cart-item-variant">Variant: ${item.color}</span>
          <span class="cart-item-price">$${product.price}</span>
        </div>
        <div class="cart-item-actions">
          <button class="cart-item-remove" onclick="removeFromCart(${product.id}, '${item.color}')">Remove</button>
          <div class="cart-qty-ctrl">
            <button onclick="updateCartQty(${product.id}, '${item.color}', -1)">&minus;</button>
            <span>${item.quantity}</span>
            <button onclick="updateCartQty(${product.id}, '${item.color}', 1)">&plus;</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  updatePricingDetails(subtotal);
}

function updatePricingDetails(subtotal) {
  let discount = 0;
  if (isCouponApplied) {
    discount = subtotal * couponDiscount;
    document.getElementById('discount-row').style.display = 'flex';
    document.getElementById('cart-discount').textContent = `-$${discount.toFixed(2)}`;
    document.getElementById('discount-row').querySelector('span:first-child').textContent = `Discount (${couponDiscount * 100}%)`;
  } else {
    document.getElementById('discount-row').style.display = 'none';
  }

  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 15.00;
  const total = subtotal - discount + shipping;

  document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('cart-shipping').textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
  document.getElementById('cart-total').textContent = `$${total.toFixed(2)}`;
}

window.applyCoupon = function() {
  const code = document.getElementById('coupon-code').value.toUpperCase().trim();
  if (code === 'AURA10') {
    isCouponApplied = true;
    couponDiscount = 0.10;
    appliedCouponCode = 'AURA10';
    alert('Coupon code applied successfully! 10% discount subtracted.');
  } else if (code === 'WELCOME20') {
    isCouponApplied = true;
    couponDiscount = 0.20;
    appliedCouponCode = 'WELCOME20';
    alert('Coupon code applied successfully! 20% discount subtracted.');
  } else {
    isCouponApplied = false;
    couponDiscount = 0;
    appliedCouponCode = '';
    alert('Invalid coupon code. Try AURA10 or WELCOME20.');
  }
  renderCart();
};

// Product Detail Modal management
window.openProductModal = function(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  activeProduct = product;
  activeDetailTab = 'desc';

  const modal = document.getElementById('product-detail-modal');
  const modalContent = document.getElementById('product-modal-content');
  
  const discountText = product.originalPrice > product.price ? `
    <span class="detail-price">$${product.price}</span>
    <span class="detail-old-price">$${product.originalPrice}</span>
  ` : `<span class="detail-price">$${product.price}</span>`;

  // Colors check
  let colorsHTML = '';
  if (product.variants && product.variants.colors) {
    colorsHTML = `
      <div>
        <h4 class="options-title">Select Color:</h4>
        <div class="color-options">
          ${product.variants.colors.map((c, i) => `
            <div class="color-swatch ${i === 0 ? 'active' : ''}" style="background-color: ${c.hex};" onclick="selectColorSwatch(this, '${c.name}')" title="${c.name}"></div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Thumbnails check
  const thumbsHTML = product.images.map((img, i) => `
    <div class="thumb ${i === 0 ? 'active' : ''}" onclick="switchModalGalleryImage(this, '${img}')">
      <img src="${img}" alt="${product.name}" onerror="handleImageError(this, ${product.id})">
    </div>
  `).join('');

  modalContent.innerHTML = `
    <!-- Gallery -->
    <div class="gallery-container">
      <div class="main-image-view">
        <img src="${product.images[0]}" alt="${product.name}" id="detail-main-img" onerror="handleImageError(this, ${product.id})">
      </div>
      <div class="gallery-thumbnails">
        ${thumbsHTML}
      </div>
    </div>

    <!-- Product Info -->
    <div class="product-detail-info">
      <div class="detail-badge-row">
        <span class="category-tag">${product.category}</span>
        <div class="detail-rating">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
          <span>${product.rating}</span>
          <span>(${product.reviewsCount} reviews)</span>
        </div>
      </div>

      <h1 class="detail-title">${product.name}</h1>
      <div class="detail-price-row">
        ${discountText}
      </div>
      
      <p class="detail-desc">${product.description}</p>
      
      <!-- Variant Selectors -->
      <div id="modal-color-selection">
        ${colorsHTML}
      </div>

      <!-- Purchase Row -->
      <div class="purchase-row">
        <div class="quantity-selector">
          <button class="qty-btn" onclick="updateModalQty(-1)">&minus;</button>
          <span class="qty-val" id="detail-qty-val">1</span>
          <button class="qty-btn" onclick="updateModalQty(1)">&plus;</button>
        </div>
        <button class="btn-primary" style="flex: 1;" onclick="addModalItemToCart()">
          Add to Shopping Bag
        </button>
      </div>

      <!-- Tabs Navigation -->
      <div class="tab-nav">
        <button class="tab-btn active" id="btn-tab-desc" onclick="setDetailTab('desc')">Features</button>
        <button class="tab-btn" id="btn-tab-specs" onclick="setDetailTab('specs')">Specifications</button>
        <button class="tab-btn" id="btn-tab-reviews" onclick="setDetailTab('reviews')">Reviews (${product.reviews.length})</button>
      </div>

      <!-- Features Tab Pane -->
      <div class="tab-pane active" id="pane-tab-desc">
        <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; color: var(--text-secondary);">
          ${product.features.map(f => `<li>${f}</li>`).join('')}
        </ul>
      </div>

      <!-- Specs Tab Pane -->
      <div class="tab-pane" id="pane-tab-specs">
        <div class="spec-list">
          ${Object.entries(product.specs).map(([lbl, val]) => `
            <div class="spec-item">
              <span class="spec-label">${lbl}</span>
              <span class="spec-val">${val}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Reviews Tab Pane -->
      <div class="tab-pane" id="pane-tab-reviews">
        <div class="reviews-section" id="reviews-list-container">
          ${renderReviewsHTML(product.reviews)}
        </div>
        
        <!-- Add a review form -->
        <form class="add-review-form" onsubmit="handleReviewSubmit(event)">
          <h4>Write a Customer Review</h4>
          <div style="display: flex; gap: 1rem; align-items: center;">
            <span style="font-size: 0.9rem; font-weight: 700; color: var(--text-secondary);">Your Rating:</span>
            <div class="star-rating-input" id="review-stars-selector">
              ${[1,2,3,4,5].map(i => `
                <svg data-rating="${i}" onclick="selectReviewRatingInput(${i})" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              `).join('')}
            </div>
          </div>
          <input type="text" id="review-author-input" placeholder="Your Name" required>
          <textarea id="review-text-input" placeholder="What did you like or dislike about the product?" required></textarea>
          <button type="submit" class="btn-primary" style="width: auto; align-self: flex-start; padding: 0.6rem 1.5rem;">Submit Review</button>
        </form>
      </div>
    </div>
  `;
  
  // Set default selected variant attribute
  const swatches = document.querySelectorAll('.color-swatch');
  const defaultColor = swatches.length > 0 ? product.variants.colors[0].name : 'Default';
  modalContent.setAttribute('data-selected-color', defaultColor);
  modalContent.setAttribute('data-selected-rating', '5'); // default rating submit

  // Select default 5 stars in review form
  selectReviewRatingInput(5);

  modal.classList.add('active');
};

window.closeProductModal = function() {
  document.getElementById('product-detail-modal').classList.remove('active');
  activeProduct = null;
};

// Modal helpers
window.switchModalGalleryImage = function(thumbElement, imageSrc) {
  document.getElementById('detail-main-img').src = imageSrc;
  document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
  thumbElement.classList.add('active');
};

window.selectColorSwatch = function(swatchElement, colorName) {
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
  swatchElement.classList.add('active');
  document.getElementById('product-modal-content').setAttribute('data-selected-color', colorName);
};

window.updateModalQty = function(delta) {
  const qtySpan = document.getElementById('detail-qty-val');
  let currentVal = parseInt(qtySpan.textContent);
  currentVal += delta;
  if (currentVal >= 1) {
    qtySpan.textContent = currentVal;
  }
};

window.addModalItemToCart = function() {
  if (!activeProduct) return;
  const qty = parseInt(document.getElementById('detail-qty-val').textContent);
  const color = document.getElementById('product-modal-content').getAttribute('data-selected-color');
  
  addToCart(activeProduct.id, qty, color);
  closeProductModal();
  toggleCartDrawer(true);
};

window.setDetailTab = function(tabName) {
  activeDetailTab = tabName;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === `btn-tab-${tabName}`);
  });
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === `pane-tab-${tabName}`);
  });
};

// Review Submission
function renderReviewsHTML(reviewsArray) {
  if (reviewsArray.length === 0) {
    return `<p style="color: var(--text-secondary); italic">No reviews yet. Be the first to share your thoughts!</p>`;
  }
  return reviewsArray.map(r => `
    <div class="review-card">
      <div class="review-header">
        <span class="review-author">${r.author}</span>
        <div class="review-stars">
          ${Array.from({ length: 5 }, (_, i) => `
            <svg style="width: 14px; height: 14px; fill: ${i < r.rating ? 'var(--warning)' : 'none'}; stroke: var(--warning);" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke-width="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          `).join('')}
        </div>
      </div>
      <span class="review-date">${r.date}</span>
      <p class="review-text" style="margin-top: 0.5rem;">${r.text}</p>
    </div>
  `).join('');
}

window.selectReviewRatingInput = function(rating) {
  document.getElementById('product-modal-content').setAttribute('data-selected-rating', rating);
  const stars = document.querySelectorAll('#review-stars-selector svg');
  stars.forEach(star => {
    const val = parseInt(star.getAttribute('data-rating'));
    if (val <= rating) {
      star.classList.add('filled');
    } else {
      star.classList.remove('filled');
    }
  });
};

window.handleReviewSubmit = function(event) {
  event.preventDefault();
  if (!activeProduct) return;

  const author = document.getElementById('review-author-input').value.trim();
  const text = document.getElementById('review-text-input').value.trim();
  const rating = parseInt(document.getElementById('product-modal-content').getAttribute('data-selected-rating'));
  const today = new Date().toISOString().split('T')[0];

  const newReview = { author, rating, date: today, text };
  
  // Update state in runtime PRODUCTS array
  activeProduct.reviews.unshift(newReview);
  
  // Re-calculate average ratings
  const totalStars = activeProduct.reviews.reduce((acc, r) => acc + r.rating, 0);
  activeProduct.rating = parseFloat((totalStars / activeProduct.reviews.length).toFixed(1));
  activeProduct.reviewsCount = activeProduct.reviews.length;

  // Re-render UI
  document.getElementById('reviews-list-container').innerHTML = renderReviewsHTML(activeProduct.reviews);
  
  // Re-update tab title review counts
  document.getElementById('btn-tab-reviews').textContent = `Reviews (${activeProduct.reviews.length})`;

  // Re-render grids
  renderFeaturedProducts();
  renderShopProducts();

  // Reset inputs
  document.getElementById('review-author-input').value = '';
  document.getElementById('review-text-input').value = '';
  selectReviewRatingInput(5);
};

// Checkout Wizard Logic
window.openCheckoutWizard = function() {
  if (!currentUser) {
    alert('Please login or register to complete your purchase.');
    navigateTo('auth');
    return;
  }
  if (cart.length === 0) {
    alert('Your shopping cart is empty.');
    return;
  }
  toggleCartDrawer(false);
  
  // Prefill shipping details using currentUser session details
  if (currentUser) {
    document.getElementById('ship-first-name').value = currentUser.name.split(' ')[0] || '';
    document.getElementById('ship-last-name').value = currentUser.name.split(' ').slice(1).join(' ') || '';
    document.getElementById('ship-address').value = currentUser.address || '';
    document.getElementById('ship-email').value = currentUser.email || '';
  }

  // Reset Wizard steps state
  activeCheckoutStep = 'shipping';
  document.getElementById('checkout-step-shipping').style.display = 'grid';
  document.getElementById('checkout-step-payment').style.display = 'none';
  document.getElementById('checkout-step-success').style.display = 'none';
  
  // Reset payment method choice to default Card
  const paySelector = document.getElementById('checkout-payment-method');
  if (paySelector) {
    paySelector.value = 'card';
    toggleCheckoutPaymentMethod('card');
  }

  // Synchronise Indicators
  document.getElementById('step-indicator-shipping').className = 'step-indicator active';
  document.getElementById('step-indicator-payment').className = 'step-indicator';
  document.getElementById('step-indicator-success').className = 'step-indicator';

  // Render Order review
  const container = document.getElementById('checkout-summary-items');
  let subtotal = 0;
  
  container.innerHTML = cart.map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    if (!product) return '';
    
    const price = product.price * item.quantity;
    subtotal += price;
    return `
      <div class="summary-item-row">
        <span>${product.name} (x${item.quantity})</span>
        <span>$${price.toFixed(2)}</span>
      </div>`;
  }).join('');

  let discount = 0;
  if (isCouponApplied) {
    discount = subtotal * couponDiscount;
    document.getElementById('checkout-discount-row').style.display = 'flex';
    document.getElementById('checkout-discount').textContent = `-$${discount.toFixed(2)}`;
  } else {
    document.getElementById('checkout-discount-row').style.display = 'none';
  }

  const shipping = subtotal > 150 ? 0 : 15.00;
  const total = subtotal - discount + shipping;

  document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('checkout-total').textContent = `$${total.toFixed(2)}`;

  document.getElementById('checkout-modal').classList.add('active');
};

window.closeCheckoutWizard = function() {
  document.getElementById('checkout-modal').classList.remove('active');
};

window.advanceCheckoutStep = function(stepName) {
  // Validate shipping form first before moving forward
  if (stepName === 'payment') {
    const firstName = document.getElementById('ship-first-name').value.trim();
    const lastName = document.getElementById('ship-last-name').value.trim();
    const address = document.getElementById('ship-address').value.trim();
    const city = document.getElementById('ship-city').value.trim();
    const state = document.getElementById('ship-state').value.trim();
    const zip = document.getElementById('ship-zip').value.trim();
    const email = document.getElementById('ship-email').value.trim();

    if (!firstName || !lastName || !address || !city || !state || !zip || !email) {
      alert('Please fill out all shipping details.');
      return;
    }
    
    // Switch Views
    document.getElementById('checkout-step-shipping').style.display = 'none';
    document.getElementById('checkout-step-payment').style.display = 'grid';
    
    // Switch Indicators
    document.getElementById('step-indicator-shipping').className = 'step-indicator completed';
    document.getElementById('step-indicator-payment').className = 'step-indicator active';
  } else if (stepName === 'shipping') {
    // Going back
    document.getElementById('checkout-step-shipping').style.display = 'grid';
    document.getElementById('checkout-step-payment').style.display = 'none';
    
    document.getElementById('step-indicator-shipping').className = 'step-indicator active';
    document.getElementById('step-indicator-payment').className = 'step-indicator';
  }
  activeCheckoutStep = stepName;
};

// Form formatting controls for Payment Visual
window.formatCardNumber = function(e) {
  let value = e.target.value.replace(/\D/g, '');
  let formatted = '';
  for (let i = 0; i < value.length; i++) {
    if (i > 0 && i % 4 === 0) formatted += ' ';
    formatted += value[i];
  }
  e.target.value = formatted;
};

window.formatCardExpiry = function(e) {
  let value = e.target.value.replace(/\D/g, '');
  if (value.length > 2) {
    e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
  } else {
    e.target.value = value;
  }
};

window.flipCard = function(isBack) {
  const cardElement = document.getElementById('credit-card-preview');
  if (isBack) {
    cardElement.classList.add('flip');
  } else {
    cardElement.classList.remove('flip');
  }
};

window.updateCardPreview = function() {
  const cardName = document.getElementById('pay-card-name').value;
  const cardNumber = document.getElementById('pay-card-number').value;
  const cardExpiry = document.getElementById('pay-card-expiry').value;
  const cardCvv = document.getElementById('pay-card-cvv').value;

  document.getElementById('preview-card-holder').textContent = cardName || 'JOHN DOE';
  document.getElementById('preview-card-number').textContent = cardNumber || '•••• •••• •••• ••••';
  document.getElementById('preview-card-expiry').textContent = cardExpiry || 'MM/YY';
  document.getElementById('preview-card-cvv').textContent = cardCvv || '•••';
};

// Submit Order flow (payment api simulator)
// Toggle Payment fields visible based on checkout select option
window.toggleCheckoutPaymentMethod = function(method) {
  const cardFields = document.getElementById('credit-card-inputs-wrapper');
  const cardPreview = document.getElementById('credit-card-preview-wrapper');
  const codWrapper = document.getElementById('cod-inputs-wrapper');
  const submitBtn = document.getElementById('checkout-submit-btn');

  if (method === 'cod') {
    if (cardFields) cardFields.style.display = 'none';
    if (cardPreview) cardPreview.style.display = 'none';
    if (codWrapper) codWrapper.style.display = 'block';
    if (submitBtn) submitBtn.textContent = 'Confirm Order (COD)';
    
    document.getElementById('pay-card-name').removeAttribute('required');
    document.getElementById('pay-card-number').removeAttribute('required');
    document.getElementById('pay-card-expiry').removeAttribute('required');
    document.getElementById('pay-card-cvv').removeAttribute('required');
  } else {
    if (cardFields) cardFields.style.display = 'block';
    if (cardPreview) cardPreview.style.display = 'flex';
    if (codWrapper) codWrapper.style.display = 'none';
    if (submitBtn) submitBtn.textContent = 'Pay Now';

    document.getElementById('pay-card-name').setAttribute('required', '');
    document.getElementById('pay-card-number').setAttribute('required', '');
    document.getElementById('pay-card-expiry').setAttribute('required', '');
    document.getElementById('pay-card-cvv').setAttribute('required', '');
  }
};

// Submit Order flow (payment api simulator)
window.handleCheckoutSubmit = function(event) {
  event.preventDefault();
  
  // Hide form, show secure loading screen
  document.getElementById('checkout-step-payment').style.display = 'none';
  document.getElementById('checkout-step-success').style.display = 'flex';
  
  // Set headers
  document.getElementById('step-indicator-payment').className = 'step-indicator completed';
  document.getElementById('step-indicator-success').className = 'step-indicator active';

  const paymentMethod = document.getElementById('checkout-payment-method').value;
  const isCOD = (paymentMethod === 'cod');

  const loadingTitle = document.getElementById('checkout-loading-elements').querySelector('h3');
  const loadingDesc = document.getElementById('checkout-loading-elements').querySelector('p');

  if (isCOD) {
    loadingTitle.textContent = "Recording COD Invoice Details...";
    loadingDesc.textContent = "Please wait while we record order parameters in the secure databases and notify fulfillment teams.";
  } else {
    loadingTitle.textContent = "Authorizing Secure Payment";
    loadingDesc.textContent = "Please wait while we establish a secure socket connection and run verification checks with the banking network APIs.";
  }
  
  // Simulated Loading Stages (Bank Network API delay)
  setTimeout(() => {
    // Transition to success screen
    document.getElementById('checkout-loading-elements').classList.remove('active');
    document.getElementById('checkout-loading-elements').style.display = 'none';
    
    document.getElementById('checkout-success-elements').classList.add('active');
    document.getElementById('checkout-success-checkmark').style.display = 'flex';
    document.getElementById('step-indicator-success').className = 'step-indicator completed';

    const successTitle = document.getElementById('checkout-success-elements').querySelector('h3');
    const successDesc = document.getElementById('checkout-success-elements').querySelector('p');

    if (isCOD) {
      successTitle.textContent = "COD Order Placed Successfully!";
      successDesc.textContent = "Thank you for shopping at Aura. Your Cash on Delivery order is confirmed and shipping logistics have been initiated. You can review details under your Orders tab.";
    } else {
      successTitle.textContent = "Card Authorized Successfully!";
      successDesc.textContent = "Thank you for shopping at Aura. Your credit card transaction was approved. A shipping confirmation has been logged to your account dashboard.";
    }
    
    saveCompletedOrder(paymentMethod);
  }, 2200);
};

function saveCompletedOrder(paymentMethod) {
  const firstName = document.getElementById('ship-first-name').value;
  const lastName = document.getElementById('ship-last-name').value;
  const address = document.getElementById('ship-address').value;
  const email = document.getElementById('ship-email').value;

  let subtotal = 0;
  const itemsSummary = cart.map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    const itemPrice = product ? product.price : 0;
    subtotal += itemPrice * item.quantity;
    return {
      id: item.id,
      name: product ? product.name : 'Unknown Product',
      color: item.color,
      quantity: item.quantity,
      price: itemPrice
    };
  });

  const discount = isCouponApplied ? subtotal * couponDiscount : 0;
  const shipping = subtotal > 150 ? 0 : 15.00;
  const total = subtotal - discount + shipping;

  const newOrder = {
    id: `AURA-${Math.floor(100000 + Math.random() * 900000)}`,
    customerEmail: currentUser ? currentUser.email : email,
    date: new Date().toLocaleDateString(),
    items: itemsSummary,
    subtotal,
    discount,
    total,
    shippingAddress: `${firstName} ${lastName}, ${address}`,
    email,
    paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Credit Card',
    status: paymentMethod === 'cod' ? 'Confirmed (COD)' : 'Paid (Card)'
  };

  // Add order to database array
  orders.unshift(newOrder);
  localStorage.setItem('aura_orders', JSON.stringify(orders));

  // Reset cart
  cart = [];
  localStorage.setItem('aura_cart', JSON.stringify([]));
  isCouponApplied = false;
  appliedCouponCode = '';
  couponDiscount = 0;

  // Clear inputs
  document.getElementById('checkout-form').reset();
  document.getElementById('preview-card-holder').textContent = 'JOHN DOE';
  document.getElementById('preview-card-number').textContent = '•••• •••• •••• ••••';
  document.getElementById('preview-card-expiry').textContent = 'MM/YY';
  document.getElementById('preview-card-cvv').textContent = '•••';

  // Update navbar/dashboard badges
  updateCartBadges();
  renderOrders();

  // Show Toast Notification
  showOrderToast(newOrder.id, newOrder.paymentMethod);
}

window.finishCheckout = function() {
  closeCheckoutWizard();
  navigateTo('orders');
};

// Render past orders lists
// Render past orders lists
function renderOrders() {
  const container = document.getElementById('orders-container');
  if (!container) return;

  // Filter orders by currentUser email if logged in as user
  const userOrders = orders.filter(o => currentUser && o.customerEmail === currentUser.email);

  if (userOrders.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 4rem; color: var(--text-secondary)">
        <p style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.5rem;">No purchase history found.</p>
        <p>Your orders will show here once you complete a purchase in our simulated checkout.</p>
        <button class="btn-primary" style="width: auto; padding: 0.6rem 1.5rem; margin-top: 1.5rem;" onclick="navigateTo('shop')">Visit Store</button>
      </div>`;
    return;
  }

  container.innerHTML = userOrders.map(order => {
    const productsHTML = order.items.map(item => `
      <div class="order-product-row">
        <div class="order-product-info">
          <div class="order-product-img">
            <svg style="width:24px; height:24px;" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="var(--text-secondary)" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
            </svg>
          </div>
          <div>
            <span style="font-weight: 700;">${item.name}</span>
            <div style="font-size: 0.8rem; color: var(--text-secondary);">Variant: ${item.color} &bull; Qty: ${item.quantity}</div>
          </div>
        </div>
        <span style="font-weight: 700;">$${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    `).join('');

    return `
      <div class="order-group">
        <div class="order-group-header">
          <div class="order-meta-info">
            <div>
              <label>Order ID</label>
              <span>#${order.id}</span>
            </div>
            <div>
              <label>Date Placed</label>
              <span>${order.date}</span>
            </div>
            <div>
              <label>Ship To</label>
              <span title="${order.shippingAddress}">${order.shippingAddress.substring(0, 24)}...</span>
            </div>
          </div>
          <div class="order-total-price">
            Total paid: $${order.total.toFixed(2)}
          </div>
        </div>
        <div class="order-body">
          ${productsHTML}
          <div style="margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px dashed var(--border-color); display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-secondary);">
            <span>Subtotal: $${order.subtotal.toFixed(2)} ${order.discount > 0 ? `&bull; Discount: -$${order.discount.toFixed(2)}` : ''} &bull; Shipping: Free</span>
            <span style="color: var(--success); font-weight: 700;">${order.status}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Toast notification trigger
window.showOrderToast = function(orderId, paymentMethod) {
  const toast = document.getElementById('order-success-toast');
  const title = document.getElementById('toast-title');
  const msg = document.getElementById('toast-msg');

  if (toast && title && msg) {
    title.textContent = `Order Placed Successfully!`;
    msg.textContent = `Order #${orderId} confirmed via ${paymentMethod}.`;
    toast.classList.add('active');
    
    setTimeout(() => {
      closeOrderToast();
    }, 5000);
  }
};

window.closeOrderToast = function() {
  const toast = document.getElementById('order-success-toast');
  if (toast) {
    toast.classList.remove('active');
  }
};

// Auth Tab Switching
window.switchAuthTab = function(tabName) {
  document.querySelectorAll('.auth-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === `tab-btn-${tabName}`);
  });

  document.querySelectorAll('.auth-form-pane').forEach(form => {
    form.classList.toggle('active', form.id === `user-${tabName}-form` || form.id === `${tabName}-form`);
  });
};

// Auth Submission logic
window.handleUserLogin = function(event) {
  event.preventDefault();
  const usernameOrEmail = document.getElementById('login-username').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;

  const foundUser = users.find(u => 
    (u.username.toLowerCase() === usernameOrEmail || u.email.toLowerCase() === usernameOrEmail) && 
    u.password === password && u.role !== 'admin'
  );

  if (foundUser) {
    currentUser = foundUser;
    localStorage.setItem('aura_currentUser', JSON.stringify(currentUser));
    alert(`Welcome back, ${currentUser.name}!`);
    renderNavigation();
    navigateTo('home');
    document.getElementById('user-login-form').reset();
  } else {
    alert('Invalid username/email or password. Please try again.');
  }
};

window.handleUserRegister = function(event) {
  event.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const address = document.getElementById('reg-address').value.trim();
  const password = document.getElementById('reg-password').value;

  const exists = users.some(u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    alert('Username or Email already registered.');
    return;
  }

  const newUser = {
    name, username, email, phone, address, password, role: 'user'
  };

  users.push(newUser);
  localStorage.setItem('aura_users', JSON.stringify(users));

  currentUser = newUser;
  localStorage.setItem('aura_currentUser', JSON.stringify(currentUser));

  alert(`Account created successfully! Welcome, ${name}.`);
  renderNavigation();
  navigateTo('home');
  document.getElementById('user-register-form').reset();
};

window.handleAdminLogin = function(event) {
  event.preventDefault();
  const email = document.getElementById('admin-email').value.trim().toLowerCase();
  const password = document.getElementById('admin-password').value;

  const adminUser = users.find(u => u.email.toLowerCase() === email && u.password === password && u.role === 'admin');

  if (adminUser) {
    currentUser = adminUser;
    localStorage.setItem('aura_currentUser', JSON.stringify(currentUser));
    alert('Logged in as Administrator.');
    renderNavigation();
    renderAdminDashboard();
    navigateTo('admin-dashboard');
    document.getElementById('admin-login-form').reset();
  } else {
    alert('Invalid Admin credentials.');
  }
};

window.handleLogout = function(event) {
  if (event) event.preventDefault();
  currentUser = null;
  localStorage.removeItem('aura_currentUser');
  alert('You have logged out.');
  renderNavigation();
  navigateTo('home');
};

// Admin metrics and tables rendering
window.renderAdminDashboard = function() {
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  document.getElementById('admin-total-revenue').textContent = `$${totalRevenue.toFixed(2)}`;

  const customerCount = users.filter(u => u.role !== 'admin').length;
  document.getElementById('admin-total-customers').textContent = customerCount;

  document.getElementById('admin-total-products').textContent = PRODUCTS.length;
  document.getElementById('admin-total-orders').textContent = orders.length;

  const salesByCategory = { Audio: 0, Wearables: 0, Workspace: 0, Gaming: 0 };
  orders.forEach(order => {
    order.items.forEach(item => {
      const prod = PRODUCTS.find(p => p.id === item.id);
      if (prod && salesByCategory.hasOwnProperty(prod.category)) {
        salesByCategory[prod.category] += item.price * item.quantity;
      }
    });
  });

  const barContainer = document.getElementById('admin-category-bars-container');
  if (barContainer) {
    const maxSales = Math.max(...Object.values(salesByCategory), 100);
    barContainer.innerHTML = Object.entries(salesByCategory).map(([cat, val]) => {
      const percentage = (val / maxSales) * 100;
      return `
        <div class="admin-chart-row">
          <div class="admin-chart-info">
            <span>${cat}</span>
            <span>$${val.toFixed(2)}</span>
          </div>
          <div class="admin-chart-track">
            <div class="admin-chart-fill" style="width: ${percentage}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }
};

window.renderAdminOrders = function() {
  const body = document.getElementById('admin-orders-table-body');
  if (!body) return;

  if (orders.length === 0) {
    body.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-secondary);">No orders recorded.</td></tr>`;
    return;
  }

  body.innerHTML = orders.map(o => `
    <tr>
      <td style="font-weight:700;">#${o.id}</td>
      <td>${o.customerEmail}</td>
      <td>${o.shippingAddress}</td>
      <td style="font-weight:700;">$${o.total.toFixed(2)}</td>
      <td><span style="font-weight:600; font-size:0.8rem; background:rgba(99,102,241,0.1); border:1px solid var(--accent-primary); border-radius:4px; padding:2px 8px; color:var(--accent-primary);">${o.paymentMethod}</span></td>
      <td>${o.date}</td>
      <td><span style="color: var(--success); font-weight: 700;">${o.status}</span></td>
    </tr>
  `).join('');
};

window.renderAdminCustomers = function() {
  const body = document.getElementById('admin-customers-table-body');
  if (!body) return;

  const customers = users.filter(u => u.role !== 'admin');

  if (customers.length === 0) {
    body.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-secondary);">No customers registered.</td></tr>`;
    return;
  }

  body.innerHTML = customers.map(c => `
    <tr>
      <td style="font-weight:700;">${c.name}</td>
      <td>@${c.username}</td>
      <td>${c.email}</td>
      <td>${c.phone || 'N/A'}</td>
      <td>${c.address || 'N/A'}</td>
    </tr>
  `).join('');
};

window.handleAdminAddProduct = function(event) {
  event.preventDefault();
  const name = document.getElementById('prod-name').value.trim();
  const category = document.getElementById('prod-category').value;
  const price = parseFloat(document.getElementById('prod-price').value);
  const oldPriceVal = document.getElementById('prod-old-price').value;
  const originalPrice = oldPriceVal ? parseFloat(oldPriceVal) : price;
  const description = document.getElementById('prod-desc').value.trim();
  const assetOption = document.getElementById('prod-image-select').value;

  let imagePath = "";
  if (assetOption === "1") imagePath = "assets/products/headphones_1.png";
  else if (assetOption === "2") imagePath = "assets/products/watch_1.png";
  else if (assetOption === "3") imagePath = "assets/products/keyboard_1.png";
  else if (assetOption === "4") imagePath = "assets/products/chair_1.png";
  else if (assetOption === "5") imagePath = "assets/products/monitor_1.png";
  else if (assetOption === "6") imagePath = "assets/products/lights_1.png";

  const newProduct = {
    id: PRODUCTS.length + 1,
    name,
    category,
    price,
    originalPrice,
    rating: 5.0,
    reviewsCount: 0,
    description,
    features: [
      "Hand-inspected for highest quality standards",
      "Sleek modern design curves",
      "1-year warranty included out-of-the-box"
    ],
    specs: {
      "Brand": "Aura Design Lab",
      "Material": "Eco-conscious compounds",
      "Warranty": "12 Months Limited"
    },
    variants: {
      colors: [
        { name: "Stealth Charcoal", hex: "#334155" }
      ]
    },
    images: [imagePath],
    reviews: []
  };

  PRODUCTS.push(newProduct);
  window.saveProductsToStorage();

  alert(`Product "${name}" successfully added to the catalog!`);
  document.getElementById('admin-add-product-form').reset();
  
  renderShopProducts();
  renderFeaturedProducts();
  renderAdminDashboard();
  navigateTo('shop');
};
