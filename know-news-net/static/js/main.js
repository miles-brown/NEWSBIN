// Know News Net - Main JavaScript File

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initBreakingNewsTicker();
    initNavigation();
    initSearch();
    initNewsletterSignup();
    initLazyLoading();
    initScrollEffects();
    initAdRotation();
    
    // Auto-refresh data
    startAutoRefresh();
});

// Breaking News Ticker
function initBreakingNewsTicker() {
    const ticker = document.getElementById('ticker-text');
    if (!ticker) return;
    
    // Fetch and update breaking news
    function updateBreakingNews() {
        fetch('/api/breaking-news')
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0) {
                    const tickerItems = data.map(item => 
                        `<span class="ticker-item">${item.text}</span>`
                    ).join('');
                    ticker.innerHTML = tickerItems;
                    
                    // Show ticker if hidden
                    const tickerContainer = document.querySelector('.breaking-news-ticker');
                    if (tickerContainer) {
                        tickerContainer.style.display = 'flex';
                    }
                } else {
                    // Hide ticker if no breaking news
                    const tickerContainer = document.querySelector('.breaking-news-ticker');
                    if (tickerContainer) {
                        tickerContainer.style.display = 'none';
                    }
                }
            })
            .catch(error => {
                console.log('Error fetching breaking news:', error);
            });
    }
    
    // Update immediately and then every 30 seconds
    updateBreakingNews();
    setInterval(updateBreakingNews, 30000);
    
    // Pause ticker on hover
    const tickerContainer = document.querySelector('.breaking-news-ticker');
    if (tickerContainer) {
        tickerContainer.addEventListener('mouseenter', function() {
            ticker.style.animationPlayState = 'paused';
        });
        
        tickerContainer.addEventListener('mouseleave', function() {
            ticker.style.animationPlayState = 'running';
        });
    }
}

// Navigation
function initNavigation() {
    // Mobile menu toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }
    
    // Dropdown menus
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
        const toggle = dropdown.querySelector('.dropdown-toggle');
        const menu = dropdown.querySelector('.dropdown-menu');
        
        if (toggle && menu) {
            toggle.addEventListener('click', function(e) {
                e.preventDefault();
                dropdown.classList.toggle('active');
            });
            
            // Close dropdown when clicking outside
            document.addEventListener('click', function(e) {
                if (!dropdown.contains(e.target)) {
                    dropdown.classList.remove('active');
                }
            });
        }
    });
    
    // Active navigation highlighting
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
}

// Search functionality
function initSearch() {
    const searchForm = document.querySelector('.search-form');
    const searchInput = document.querySelector('.search-input');
    
    if (searchForm && searchInput) {
        // Auto-complete suggestions (basic implementation)
        let searchTimeout;
        
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const query = this.value.trim();
            
            if (query.length > 2) {
                searchTimeout = setTimeout(() => {
                    // You could implement search suggestions here
                    console.log('Searching for:', query);
                }, 300);
            }
        });
        
        // Search form submission
        searchForm.addEventListener('submit', function(e) {
            const query = searchInput.value.trim();
            if (!query) {
                e.preventDefault();
                searchInput.focus();
            }
        });
    }
}

// Newsletter signup
function initNewsletterSignup() {
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    
    newsletterForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = form.querySelector('.newsletter-input');
            const email = emailInput.value.trim();
            
            if (validateEmail(email)) {
                // Simulate newsletter signup
                showNotification('Thank you for subscribing to Know News Net updates!', 'success');
                emailInput.value = '';
                
                // You could send this to your backend here
                // fetch('/api/newsletter-signup', { ... })
            } else {
                showNotification('Please enter a valid email address.', 'error');
                emailInput.focus();
            }
        });
    });
}

// Lazy loading for images
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for older browsers
        images.forEach(img => {
            img.src = img.dataset.src;
        });
    }
}

// Scroll effects
function initScrollEffects() {
    let lastScrollTop = 0;
    const header = document.querySelector('.main-header');
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Hide/show header on scroll
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            // Scrolling down
            header.style.transform = 'translateY(-100%)';
        } else {
            // Scrolling up
            header.style.transform = 'translateY(0)';
        }
        
        lastScrollTop = scrollTop;
        
        // Add shadow to header when scrolled
        if (scrollTop > 0) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Ad rotation
function initAdRotation() {
    const adBanners = document.querySelectorAll('.ad-banner');
    
    adBanners.forEach(banner => {
        // Track ad impressions
        if ('IntersectionObserver' in window) {
            const adObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        // Log ad impression
                        console.log('Ad impression:', entry.target);
                        adObserver.unobserve(entry.target);
                    }
                });
            });
            
            adObserver.observe(banner);
        }
        
        // Add click tracking
        banner.addEventListener('click', function() {
            console.log('Ad clicked:', this);
            // You could send this data to your analytics service
        });
    });
}

// Auto-refresh functionality
function startAutoRefresh() {
    // Refresh breaking news every 30 seconds
    setInterval(() => {
        updateBreakingNews();
    }, 30000);
    
    // Refresh weather every 10 minutes
    setInterval(() => {
        updateWeather();
    }, 600000);
    
    // Check for new articles every 5 minutes
    setInterval(() => {
        checkForNewArticles();
    }, 300000);
}

// Update weather data
function updateWeather() {
    fetch('/api/weather')
        .then(response => response.json())
        .then(data => {
            const tempElements = document.querySelectorAll('.temperature, .weather-temp');
            const conditionElements = document.querySelectorAll('.weather-condition');
            const locationElements = document.querySelectorAll('.weather-location');
            
            tempElements.forEach(el => el.textContent = data.temperature);
            conditionElements.forEach(el => el.textContent = data.condition);
            locationElements.forEach(el => el.textContent = data.location);
        })
        .catch(error => {
            console.log('Error updating weather:', error);
        });
}

// Check for new articles
function checkForNewArticles() {
    fetch('/api/articles?limit=1')
        .then(response => response.json())
        .then(data => {
            if (data && data.length > 0) {
                const latestArticle = data[0];
                const currentHeroTitle = document.querySelector('.hero-title a');
                
                if (currentHeroTitle && currentHeroTitle.textContent !== latestArticle.title) {
                    // Show notification about new article
                    showNotification('New article available! Refresh to see the latest news.', 'info');
                }
            }
        })
        .catch(error => {
            console.log('Error checking for new articles:', error);
        });
}

// Utility functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 6px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
    `;
    
    // Add close functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0;
        line-height: 1;
    }
    
    .notification-close:hover {
        opacity: 0.8;
    }
    
    .main-header {
        transition: transform 0.3s ease;
    }
    
    .main-header.scrolled {
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }
`;
document.head.appendChild(style);

// Performance monitoring
if ('performance' in window) {
    window.addEventListener('load', function() {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
        }, 0);
    });
}

// Service worker registration (for future PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Uncomment when you have a service worker
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered'))
        //     .catch(error => console.log('SW registration failed'));
    });
}
