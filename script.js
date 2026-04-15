// Detect if device is mobile
const isMobile = () => window.innerWidth <= 768;
const isSmallScreen = () => window.innerWidth <= 480;

// Profile picture fade-out effect
window.addEventListener('scroll', () => {
    const profileContainer = document.querySelector('.profile-picture-container');
    const heroSection = document.querySelector('.hero');
    
    if (profileContainer && heroSection) {
        const heroRect = heroSection.getBoundingClientRect();
        const heroBottom = heroRect.bottom;
        
        if (heroBottom < 0) {
            // Hero section is out of view
            profileContainer.style.opacity = '0';
            profileContainer.style.pointerEvents = 'none';
        } else if (heroBottom < window.innerHeight / 2) {
            // Hero section is partially out of view, fade out
            const opacity = Math.max(0, heroBottom / (window.innerHeight / 2));
            profileContainer.style.opacity = opacity;
        } else {
            // Hero section is in view
            profileContainer.style.opacity = '1';
        }
    }
}, { passive: true });

// Falling Leaves Animation
function createFallingLeaves() {
    const leafStyles = ['🍂', '🍁', '🍃', '🍂', '🍁'];
    const leafCount = isSmallScreen() ? 3 : isMobile() ? 5 : 8;
    const footer = document.querySelector('.footer');
    const footerTop = footer ? footer.offsetTop : document.body.offsetHeight;
    
    function createLeaf() {
        const leaf = document.createElement('div');
        leaf.classList.add('leaf');
        const styleIndex = Math.floor(Math.random() * leafStyles.length);
        leaf.textContent = leafStyles[styleIndex];
        leaf.classList.add(`style${(styleIndex % 5) + 1}`);
        
        const randomLeft = Math.random() * 100;
        leaf.style.left = randomLeft + '%';
        
        // Get animation duration from the leaf's style
        const computedStyle = window.getComputedStyle(leaf);
        const animationDuration = parseFloat(computedStyle.animationDuration);
        
        document.body.appendChild(leaf);
        
        // Remove leaf when animation ends or when it reaches footer
        setTimeout(() => {
            leaf.remove();
        }, animationDuration * 1000);
    }
    
    // Create initial leaves
    for (let i = 0; i < leafCount; i++) {
        setTimeout(() => {
            createLeaf();
        }, i * (isSmallScreen() ? 800 : 500));
    }
    
    // Create new leaves periodically
    setInterval(() => {
        createLeaf();
    }, isSmallScreen() ? 2000 : 1500);
}

// Initialize falling leaves on page load
document.addEventListener('DOMContentLoaded', createFallingLeaves);

// Smooth scroll behavior for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        // Only prevent default for internal links
        if (href.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// Scroll animation for elements
const observerOptions = {
    threshold: isMobile() ? 0.15 : 0.1,
    rootMargin: isMobile() ? '0px 0px -30px 0px' : '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe project cards and skill items
document.querySelectorAll('.project-card, .skill-category, .stat').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Active navigation link highlighting
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';
    const threshold = isMobile() ? 150 : 200;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (scrollY >= sectionTop - threshold) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.style.color = 'var(--primary-color)';
        } else {
            link.style.color = 'var(--text-dark)';
        }
    });
}, { passive: true });

// Add hover effects to skill items (only for non-touch devices)
if (!isMobile()) {
    document.querySelectorAll('.skill-item').forEach(item => {
        item.addEventListener('mouseenter', function () {
            this.style.backgroundColor = 'rgba(102, 126, 234, 0.15)';
        });
        
        item.addEventListener('mouseleave', function () {
            this.style.backgroundColor = 'rgba(102, 126, 234, 0.05)';
        });
    });
} else {
    // For mobile, use click event for visual feedback
    document.querySelectorAll('.skill-item').forEach(item => {
        item.addEventListener('click', function (e) {
            e.stopPropagation();
            this.style.backgroundColor = 'rgba(102, 126, 234, 0.15)';
            setTimeout(() => {
                this.style.backgroundColor = 'rgba(102, 126, 234, 0.05)';
            }, 200);
        });
    });
}

// Counter animation for stats
function animateCounters() {
    const stats = document.querySelectorAll('.stat h3');
    
    const counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                const element = entry.target;
                const textContent = element.textContent;
                // Extract number from text (e.g., "1st Year" -> extract just the number part)
                const numberMatch = textContent.match(/\d+/);
                
                if (numberMatch) {
                    const finalValue = parseInt(numberMatch[0]);
                    const suffix = textContent.replace(/\d+/g, ''); // Get the suffix (st, +, etc.)
                    
                    animateValue(element, 0, finalValue, suffix, 1000);
                    entry.target.dataset.animated = 'true';
                    counterObserver.unobserve(element);
                }
            }
        });
    }, { threshold: 0.5 });

    stats.forEach(stat => {
        counterObserver.observe(stat);
    });
}

function animateValue(element, start, end, suffix, duration) {
    let startTimestamp = null;
    const initialContent = element.textContent;
    
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        
        element.textContent = current + suffix;
        
        if (progress < 1) {
            requestAnimationFrame(step);
        }
    };
    requestAnimationFrame(step);
}

// Initialize counter animations
document.addEventListener('DOMContentLoaded', animateCounters);

// Parallax effect for hero section (disabled on mobile for performance)
if (!isMobile()) {
    window.addEventListener('scroll', () => {
        const hero = document.querySelector('.hero');
        if (hero) {
            const scrolled = window.pageYOffset;
            hero.style.backgroundPosition = `center ${scrolled * 0.5}px`;
        }
    }, { passive: true });
}

// Add ripple effect on button click
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function (e) {
        // Only add ripple for mouse clicks, not touch
        if (e.pointerType === 'mouse' || e.pointerType === '') {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');

            // Create ripple style if it doesn't exist
            if (!document.getElementById('ripple-style')) {
                const style = document.createElement('style');
                style.id = 'ripple-style';
                style.textContent = `
                    .btn {
                        position: relative;
                        overflow: hidden;
                    }
                    .ripple {
                        position: absolute;
                        border-radius: 50%;
                        background: rgba(255, 255, 255, 0.6);
                        transform: scale(0);
                        animation: ripple-animation 0.6s ease-out;
                        pointer-events: none;
                    }
                    @keyframes ripple-animation {
                        to {
                            transform: scale(4);
                            opacity: 0;
                        }
                    }
                `;
                document.head.appendChild(style);
            }

            this.appendChild(ripple);
        }
    });
});

// Mobile menu toggle (optional, for future expansion)
document.addEventListener('DOMContentLoaded', () => {
    // You can add mobile menu functionality here if needed
    console.log('Portfolio loaded successfully!');
    
    // Re-initialize observer on window resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            console.log('Window resized - portfolio responsive');
        }, 250);
    }, { passive: true });
});

// Add fade-in animation to elements as they come into view
document.querySelectorAll('.about-text p, .contact-item').forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
    
    const elementObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: isMobile() ? 0.2 : 0.1 });

    elementObserver.observe(el);
});

// Improve touch targets on mobile
if (isMobile()) {
    document.querySelectorAll('a, button').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.height < 44) {
            el.style.padding = '12px 16px';
            el.style.minHeight = '44px';
            el.style.display = 'inline-flex';
            el.style.alignItems = 'center';
            el.style.justifyContent = 'center';
        }
    });
}

// Add prevent default for project links
document.querySelectorAll('.project-link').forEach(link => {
    const onclick = link.getAttribute('onclick');
    if (onclick && onclick.includes('alert')) {
        // Already has alert handling, don't add extra listener
    }
});
