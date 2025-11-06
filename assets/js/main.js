window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    const mainContent = document.querySelector('.main-content');

    // Animate paint path
    gsap.fromTo(".paint-path",
        { strokeDasharray: 500, strokeDashoffset: 500 },
        {
            strokeDashoffset: 0,
            duration: 2,
            ease: "power2.out",
            onComplete: () => {
                gsap.to(".loader-text", { opacity: 1, duration: 0.8 });
                setTimeout(() => {
                    gsap.to(preloader, {
                        opacity: 0,
                        duration: 0.8,
                        onComplete: () => {
                            preloader.style.visibility = 'hidden';
                            mainContent.style.opacity = 1;
                            mainContent.style.visibility = 'visible';
                            initAnimations();
                        }
                    });
                }, 800);
            }
        }
    );
});

// ===== MAIN ANIMATIONS =====
function initAnimations() {
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    // === INK SPLASH ANIMATION ===
    const splashes = document.querySelectorAll('.ink-splash');

    const inkTl = gsap.timeline({
        onComplete: () => {
            // After splashes, animate text
            gsap.to(".hero h1", { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
            gsap.to(".hero p", { opacity: 1, y: 0, duration: 1, delay: 0.3, ease: "power2.out" });
            gsap.to(".btn-shop", { opacity: 1, y: 0, duration: 1, delay: 0.6, ease: "back.out(1.7)" });
        }
    });

    splashes.forEach((splash, i) => {
        const path = splash.querySelector('.ink-path');

        // Reset path
        gsap.set(path, { scale: 0.1, transformOrigin: "50% 50%" });

        inkTl
            .to(splash, {
                opacity: 1,
                scale: 1.3,
                rotation: 20,
                x: gsap.utils.random(-100, 100),
                y: gsap.utils.random(-100, 100),
                duration: 0.8,
                ease: "back.out(2)",
                delay: i * 0.3
            })
            .to(path, {
                scale: 1,
                duration: 1.2,
                ease: "elastic.out(1, 0.5)"
            }, "<")
            .to(splash, {
                scale: 1,
                filter: "blur(0px)",
                duration: 1
            }, "<0.4");
    });

    // Optional: Add a subtle pulse after
    inkTl.to(splashes, {
        scale: 1.05,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.3
    });
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Hero text animation
    gsap.to(".hero h1", { opacity: 1, y: 0, duration: 1, delay: 0.5 });
    gsap.to(".hero p", { opacity: 1, y: 0, duration: 1, delay: 0.8 });
    gsap.to(".btn-shop", { opacity: 1, y: 0, duration: 1, delay: 1.1 });

    // Animate categories
    gsap.to(".category-card", {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        stagger: 0.2,
        ease: "back.out(1.7)",
        scrollTrigger: {
            trigger: ".category-card",
            start: "top 80%"
        }
    });

    // Animate products
    gsap.to(".product-card", {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
            trigger: ".product-card",
            start: "top 85%"
        }
    });

    // Add to cart buttons on hover
    document.querySelectorAll('.product-card').forEach(card => {
        const id = card.dataset.id;               // 1,2,3,4 …
        const link = card.querySelector('.product-link');
        link.href = `details.html?id=${id}`;
        card.addEventListener('mouseenter', () => {
            gsap.to(card.querySelector('.btn-add-cart'), { opacity: 1, x: 0, duration: 0.3 });
        });
    });

    // Animate Our Values cards
    gsap.utils.toArray('#about-us .values-card').forEach((card, i) => {
        gsap.fromTo(card,
            { opacity: 0, scale: 0.9 },
            {
                opacity: 1, scale: 1,
                duration: 0.8,
                delay: i * 0.2,
                ease: 'back.out(1.7)',
                scrollTrigger: {
                    trigger: card,
                    start: "top 85%"
                }
            }
        );
    });

    // Animate Meet Our Team cards
    gsap.utils.toArray('#about-us .team-card').forEach((card, i) => {
        gsap.fromTo(card,
            { opacity: 0, y: 30 },
            {
                opacity: 1, y: 0,
                duration: 0.8,
                delay: i * 0.2,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: card,
                    start: "top 85%"
                }
            }
        );
    });

    const electronicsSwiper = new Swiper(".electronics-swiper", {
        slidesPerView: 3,
        spaceBetween: 20,
        loop: true,
        navigation: {
            nextEl: ".electronics-swiper .swiper-button-next",
            prevEl: ".electronics-swiper .swiper-button-prev",
        },
        breakpoints: {
            768: {
                slidesPerView: 2,
            },
            576: {
                slidesPerView: 1,
            }
        }
    });


}

// ===== CART FUNCTIONALITY (DEMO) =====
let cartCount = 0;
document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        cartCount++;
        document.querySelector('.cart-count').textContent = cartCount;
        gsap.fromTo('.cart-count',
            { scale: 0 },
            { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" }
        );
    });
});