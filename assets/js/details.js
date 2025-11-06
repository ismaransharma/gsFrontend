// ===== PRELOADER =====
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    const main = document.querySelector('.main-content');
    gsap.to(preloader, {
        opacity: 0, duration: 0.5, onComplete: () => {
            preloader.style.display = 'none';
            main.style.opacity = 1;
            main.style.visibility = 'visible';
            initPage();
        }
    });
});

function initPage() {

    // 🔄 Clear cart on refresh
    localStorage.removeItem('gsprint_cart_items');

    // ===== DUMMY PRODUCTS =====
    const products = [
        { id: 1, title: "Poster Printing", price: 200, desc: "High-quality poster printing service", sku: "PS-001" },
        { id: 2, title: "Business Cards", price: 120, desc: "Premium matte or glossy business cards", sku: "BC-002" },
    ];

    const productImages = {
        1: ["https://img.drz.lazcdn.com/static/np/p/55452ff81b94408df9a0011dbacd6479.jpg_720x720q80.jpg"],
        2: ["https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1600"]
    };

    const qtyTiers = [
        { qty: 50, price: 120, unit: 2.4, savings: 0, recommended: false },
        { qty: 100, price: 200, unit: 2.0, savings: 10, recommended: true },
        { qty: 200, price: 340, unit: 1.7, savings: 15, recommended: false },
        { qty: 500, price: 700, unit: 1.4, savings: 30, recommended: false },
    ];

    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id')) || 1;
    const product = products.find(p => p.id === productId) || products[0];
    const images = productImages[productId] || [productImages[1][0]];

    // ===== FILL DETAILS =====
    document.getElementById('detail-title').textContent = product.title;
    document.getElementById('detail-price').textContent = `₹${product.price.toFixed(2)}`;
    document.getElementById('detail-desc').textContent = product.desc;
    document.getElementById('detail-sku').textContent = product.sku;

    // ===== IMAGES =====
    const mainImg = document.getElementById('detail-img');
    const thumbRow = document.getElementById('thumbnail-row');
    const zoomPanel = document.getElementById('zoom-panel');
    let currentIndex = 0;

    function setMainImage(src, idx = 0) {
        currentIndex = idx;
        mainImg.src = src;
        zoomPanel.style.backgroundImage = `url('${src}')`;
        document.querySelectorAll('.thumb').forEach((t, i) => t.classList.toggle('active', i === idx));
    }

    images.forEach((src, i) => {
        const div = document.createElement('div');
        div.className = 'thumb';
        div.innerHTML = `<img src="${src}" draggable="false">`;
        div.addEventListener('click', () => setMainImage(src, i));
        thumbRow.appendChild(div);
    });
    setMainImage(images[0]);

    // ===== ZOOM EFFECT =====
    let zoomActive = false;
    mainImg.addEventListener('mouseenter', e => {
        if (window.innerWidth > 1100) {
            zoomPanel.classList.add('visible');
            zoomActive = true;
            updateZoom(e);
        }
    });
    mainImg.addEventListener('mousemove', updateZoom);
    mainImg.addEventListener('mouseleave', () => {
        zoomPanel.classList.remove('visible');
        zoomActive = false;
    });

    function updateZoom(e) {
        if (!zoomActive) return;
        const rect = mainImg.getBoundingClientRect();
        const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
        const px = (x / rect.width) * 100;
        const py = (y / rect.height) * 100;
        zoomPanel.style.backgroundPosition = `${px}% ${py}%`;
    }

    // ===== FULLSCREEN (MOBILE) =====
    const fsOverlay = document.getElementById('fs-overlay');
    const fsImg = document.getElementById('fs-img');
    const fsClose = document.getElementById('fs-close');
    mainImg.addEventListener('click', () => {
        if (window.innerWidth <= 1100) {
            fsOverlay.classList.add('visible');
            fsImg.src = images[currentIndex];
        }
    });
    fsClose.addEventListener('click', () => fsOverlay.classList.remove('visible'));
    fsOverlay.addEventListener('click', e => { if (e.target === fsOverlay) fsOverlay.classList.remove('visible'); });

    // ===== QUANTITY TABLE =====
    const qtyTable = document.getElementById('quantity-table');
    qtyTable.innerHTML = '';
    qtyTiers.forEach(tier => {
        const row = document.createElement('div');
        row.className = 'qty-row' + (tier.recommended ? ' recommended' : '');
        row.innerHTML = `<span>${tier.qty}</span>
                         <span>₹${tier.price.toFixed(2)}</span>
                         <span class="price-unit">₹${tier.unit.toFixed(2)}/unit ${tier.savings ? `| ${tier.savings}% off` : ''}</span>`;
        row.addEventListener('click', () => document.getElementById('quantity').value = tier.qty);
        qtyTable.appendChild(row);
    });

    // ===== RELATED PRODUCTS =====
    const relatedContainer = document.getElementById('related-products');
    relatedContainer.innerHTML = '';
    products.filter(p => p.id !== productId).forEach(p => {
        const img = productImages[p.id][0];
        const div = document.createElement('div'); div.className = 'col-md-4';
        div.innerHTML = `
            <a href="details.html?id=${p.id}" class="text-decoration-none">
                <div class="card related-card shadow-sm">
                    <img src="${img}" alt="${p.title}" class="card-img-top">
                    <div class="card-body">
                        <h6 class="card-title mb-1">${p.title}</h6>
                        <div class="text-primary fw-bold">₹${p.price.toFixed(2)}</div>
                    </div>
                </div>
            </a>`;
        relatedContainer.appendChild(div);
    });

    // ===== CART =====
    const cartIcon = document.querySelector('.cart-icon');
    const cartModalEl = document.getElementById('cartModal');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalEl = document.getElementById('cart-total');
    let cart = [];

    function updateCartDisplay() {
        const totalCount = cart.reduce((sum, i) => sum + i.qty, 0);
        document.querySelectorAll('.cart-count').forEach(el => el.textContent = totalCount);

        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="text-center text-muted">Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                const div = document.createElement('div');
                div.className = 'cart-item d-flex justify-content-between align-items-center mb-2';
                div.innerHTML = `
                    <div class="d-flex align-items-center gap-2">
                        <img src="${item.img}" width="50" height="50">
                        <span>${item.title}</span>
                    </div>
                    <small>${item.size}, ${item.paper}, ${item.side}</small>
                    <div>x${item.qty}</div>
                    <div>₹${(item.price * item.qty).toFixed(2)}</div>`;
                cartItemsContainer.appendChild(div);
                total += item.price * item.qty;
            });
        }

        cartTotalEl.textContent = `₹${total.toFixed(2)}`;
        localStorage.setItem('gsprint_cart_items', JSON.stringify(cart));
    }

    cartIcon.addEventListener('click', () => {
        updateCartDisplay();
        const modal = new bootstrap.Modal(cartModalEl);
        modal.show();
    });

    // ===== DESIGN UPLOAD =====
    const uploadBtn = document.getElementById('upload-design-btn');
    const uploadInput = document.getElementById('upload-input');
    const previewContainer = document.getElementById('upload-preview-container');
    const previewImg = document.getElementById('preview-img');
    const removeBtn = document.querySelector('.preview-remove');
    let uploadedDesign = null;

    uploadBtn.addEventListener('click', () => uploadInput.click());

    uploadInput.addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;

        // Start upload state
        uploadBtn.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>Uploading...`;
        uploadBtn.classList.add('uploading');
        uploadBtn.disabled = true;

        // Simulate upload delay
        setTimeout(() => {
            uploadedDesign = URL.createObjectURL(file);

            // Show preview
            previewContainer.style.display = 'block';
            previewImg.src = uploadedDesign;
            previewImg.onload = () => previewImg.classList.add('visible');

            // Switch to uploaded state
            uploadBtn.innerHTML = `<i class="fas fa-check-circle me-2"></i>Uploaded`;
            uploadBtn.classList.remove('uploading');
            uploadBtn.classList.add('uploaded');
            uploadBtn.disabled = false;
        }, 1200);
    });

    // Remove preview
    removeBtn.addEventListener('click', () => {
        previewImg.src = '';
        previewContainer.style.display = 'none';
        uploadBtn.innerHTML = `<i class="fas fa-upload me-2"></i>Upload Design`;
        uploadBtn.classList.remove('uploaded');
        uploadedDesign = null;
    });


    // ===== ADD TO CART =====
    document.getElementById('add-to-cart-detail').addEventListener('click', () => {
        const qty = parseInt(document.getElementById('quantity').value) || 1;
        const title = document.getElementById('detail-title').textContent;
        const price = parseFloat(document.getElementById('detail-price').textContent.replace('₹', '')) || 0;
        const img = document.getElementById('detail-img').src;

        const size = document.getElementById('print-size').value;
        const paper = document.getElementById('paper-type').value;
        const side = document.getElementById('printing-side').value;
        const color = document.getElementById('color-type').value;
        const finish = document.getElementById('finishing').value;

        let existing = cart.find(i => i.title === title && i.size === size && i.paper === paper && i.side === side && i.color === color && i.finish === finish);
        if (existing) {
            existing.qty += qty;
        } else {
            cart.push({ title, price, qty, img, size, paper, side, color, finish, design: uploadedDesign });
        }

        uploadedDesign = null;
        previewImg.src = '';
        previewContainer.style.display = 'none';

        updateCartDisplay();
    });

    // ===== RATING SYSTEM =====
    const ratingContainer = document.getElementById('product-rating');
    const avgStarsEl = document.getElementById('avg-stars');
    const ratingValueEl = document.getElementById('rating-value');
    let ratings = [4, 5, 3, 5]; // sample data
    function renderRating() {
        const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 0;
        avgStarsEl.innerHTML = '';
        for (let i = 1; i <= 5; i++) {
            avgStarsEl.innerHTML += `<span><i class="fa${i <= avg ? 's' : 'r'} fa-star text-warning"></i></span>`;
        }
        ratingValueEl.textContent = `(${avg} / 5 from ${ratings.length} reviews)`;
    }
    renderRating();


}
