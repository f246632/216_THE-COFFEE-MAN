/* ================================
   THE COFFEE MAN - Gallery Module
   Beautiful Image Gallery with Modal
   ================================ */

// Gallery state
let currentImageIndex = 0;
let galleryImages = [];

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initGallery();
});

// ============================================
// Gallery Initialization
// ============================================
function initGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    const modal = document.getElementById('galleryModal');
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');
    const closeBtn = document.querySelector('.modal-close');
    const prevBtn = document.querySelector('.modal-prev');
    const nextBtn = document.querySelector('.modal-next');

    if (!galleryItems.length || !modal) return;

    // Build gallery images array
    galleryImages = Array.from(galleryItems).map((item, index) => {
        const img = item.querySelector('img');
        return {
            src: img.src,
            alt: img.alt,
            index: index
        };
    });

    // Add click event to each gallery item
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            openModal(index);
        });

        // Keyboard accessibility
        item.setAttribute('role', 'button');
        item.setAttribute('tabindex', '0');
        item.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(index);
            }
        });
    });

    // Close modal events
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // Navigation events
    if (prevBtn) {
        prevBtn.addEventListener('click', showPreviousImage);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', showNextImage);
    }

    // Close modal when clicking outside image
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);

    // Touch events for mobile swipe
    initTouchEvents(modal);

    // Prevent body scroll when modal is open
    modal.addEventListener('transitionend', function() {
        if (modal.style.display === 'block') {
            document.body.style.overflow = 'hidden';
        }
    });
}

// ============================================
// Modal Functions
// ============================================
function openModal(index) {
    const modal = document.getElementById('galleryModal');
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');

    if (!modal || !modalImg) return;

    currentImageIndex = index;
    const image = galleryImages[index];

    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';

    // Add fade-in animation
    setTimeout(() => {
        modalImg.src = image.src;
        modalImg.alt = image.alt;
        modalCaption.textContent = image.alt;

        // Image load animation
        modalImg.style.opacity = '0';
        modalImg.onload = function() {
            modalImg.style.transition = 'opacity 0.3s ease';
            modalImg.style.opacity = '1';
        };
    }, 50);

    // Update navigation button states
    updateNavigationButtons();
}

function closeModal() {
    const modal = document.getElementById('galleryModal');
    const modalImg = document.getElementById('modalImage');

    if (!modal) return;

    modalImg.style.opacity = '0';

    setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
        modalImg.src = '';
    }, 300);
}

function showNextImage() {
    currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
    updateModalImage();
}

function showPreviousImage() {
    currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
    updateModalImage();
}

function updateModalImage() {
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');
    const image = galleryImages[currentImageIndex];

    // Fade out
    modalImg.style.opacity = '0';

    setTimeout(() => {
        modalImg.src = image.src;
        modalImg.alt = image.alt;
        modalCaption.textContent = image.alt;

        // Fade in
        modalImg.onload = function() {
            modalImg.style.opacity = '1';
        };
    }, 300);

    updateNavigationButtons();
}

function updateNavigationButtons() {
    const prevBtn = document.querySelector('.modal-prev');
    const nextBtn = document.querySelector('.modal-next');

    if (!prevBtn || !nextBtn) return;

    // Always show buttons since we're using circular navigation
    prevBtn.style.display = 'block';
    nextBtn.style.display = 'block';
}

// ============================================
// Keyboard Navigation
// ============================================
function handleKeyboardNavigation(e) {
    const modal = document.getElementById('galleryModal');

    if (!modal || modal.style.display !== 'block') return;

    switch(e.key) {
        case 'Escape':
            closeModal();
            break;
        case 'ArrowLeft':
            showPreviousImage();
            break;
        case 'ArrowRight':
            showNextImage();
            break;
    }
}

// ============================================
// Touch/Swipe Events for Mobile
// ============================================
function initTouchEvents(modal) {
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;

    modal.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    modal.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const xDiff = touchStartX - touchEndX;
        const yDiff = Math.abs(touchStartY - touchEndY);

        // Only register horizontal swipes (not vertical)
        if (yDiff < 100) {
            if (xDiff > swipeThreshold) {
                // Swipe left - show next
                showNextImage();
            } else if (xDiff < -swipeThreshold) {
                // Swipe right - show previous
                showPreviousImage();
            }
        }
    }
}

// ============================================
// Image Preloading
// ============================================
function preloadAdjacentImages() {
    const nextIndex = (currentImageIndex + 1) % galleryImages.length;
    const prevIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;

    // Preload next and previous images
    [nextIndex, prevIndex].forEach(index => {
        const img = new Image();
        img.src = galleryImages[index].src;
    });
}

// Call preload when modal opens or image changes
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('galleryModal');
    if (modal) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'style' && modal.style.display === 'block') {
                    preloadAdjacentImages();
                }
            });
        });

        observer.observe(modal, { attributes: true });
    }
});

// ============================================
// Gallery Image Lazy Loading
// ============================================
function initGalleryLazyLoading() {
    const galleryItems = document.querySelectorAll('.gallery-item img');

    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;

                    // Add loading animation
                    img.style.opacity = '0';
                    img.style.transition = 'opacity 0.5s ease';

                    img.onload = function() {
                        img.style.opacity = '1';
                    };

                    // If image has data-src, load it
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }

                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px' // Start loading slightly before image enters viewport
        });

        galleryItems.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for browsers without IntersectionObserver
        galleryItems.forEach(img => {
            if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            }
        });
    }
}

// Initialize lazy loading
document.addEventListener('DOMContentLoaded', initGalleryLazyLoading);

// ============================================
// Gallery Grid Animation on Scroll
// ============================================
function initGalleryScrollAnimation() {
    const galleryItems = document.querySelectorAll('.gallery-item');

    if ('IntersectionObserver' in window) {
        const animationObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Stagger animation for each item
                    setTimeout(() => {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }, index * 50); // 50ms delay between each item

                    animationObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1
        });

        galleryItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(30px)';
            item.style.transition = `opacity 0.5s ease ${index * 0.05}s, transform 0.5s ease ${index * 0.05}s`;
            animationObserver.observe(item);
        });
    }
}

// Initialize scroll animation
document.addEventListener('DOMContentLoaded', initGalleryScrollAnimation);

// ============================================
// Image Error Handling
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const allImages = document.querySelectorAll('img');

    allImages.forEach(img => {
        img.addEventListener('error', function() {
            // Replace broken image with placeholder
            this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23f5e6d3"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="%238B4513"%3EBild nicht verfügbar%3C/text%3E%3C/svg%3E';
            this.alt = 'Bild nicht verfügbar';
            console.warn('Failed to load image:', this.dataset.originalSrc || 'unknown');
        });

        // Store original src for error reporting
        img.dataset.originalSrc = img.src;
    });
});

// ============================================
// Export functions for external use
// ============================================
window.galleryFunctions = {
    openModal,
    closeModal,
    showNextImage,
    showPreviousImage
};

// ============================================
// Performance Monitoring
// ============================================
if (window.performance && window.performance.mark) {
    window.addEventListener('load', function() {
        performance.mark('gallery-loaded');

        // Measure gallery load time
        const perfData = performance.getEntriesByType('navigation')[0];
        if (perfData) {
            console.log('Gallery Module Performance:', {
                loadTime: perfData.loadEventEnd - perfData.loadEventStart,
                domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart
            });
        }
    });
}
