(() => {
    const defaultProducts = [
        {
            id: 1,
            name: 'Premium Interior Emulsion (White)',
            category: 'Paint',
            price: 4599,
            oldPrice: 5500,
            image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
            icon: 'fa-paint-roller',
            stars: 4.8,
            ratingCount: 124,
            stock: 15,
            description: 'Luxurious matte finish interior emulsion paint with high coverage, stain resistance, and low VOC.',
            specs: ['Stain Resistant', 'High Coverage', 'Low VOC', 'Washable Finish']
        },
        {
            id: 2,
            name: 'Luxury Wall Tile Pack',
            category: 'Sanitary',
            price: 8299,
            oldPrice: 9500,
            image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80',
            icon: 'fa-toilet',
            stars: 4.6,
            ratingCount: 88,
            stock: 7,
            description: 'Premium ceramic tiles designed for elegant floors and feature walls in modern homes.',
            specs: ['Anti Slip', 'Easy Clean', 'Water Resistant', 'Modern Finish']
        },
        {
            id: 3,
            name: 'Smart LED Ceiling Light',
            category: 'Electrical',
            price: 2899,
            oldPrice: 3200,
            image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80',
            icon: 'fa-lightbulb',
            stars: 4.7,
            ratingCount: 74,
            stock: 20,
            description: 'Energy-saving LED lighting with a crisp glow and long operational life.',
            specs: ['Energy Saving', 'Warm Glow', 'Remote Ready', 'Low Heat']
        },
        {
            id: 4,
            name: 'Designer Basin Mixer',
            category: 'Sanitary',
            price: 6499,
            oldPrice: 7200,
            image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
            icon: 'fa-faucet',
            stars: 4.9,
            ratingCount: 103,
            stock: 10,
            description: 'Stylish stainless steel mixer for elegant washbasins and premium bathrooms.',
            specs: ['Corrosion Resistant', 'Easy Installation', 'Modern Finish', 'Leak Proof']
        },
        {
            id: 5,
            name: 'Weatherproof Outdoor Cable',
            category: 'Electrical',
            price: 1899,
            oldPrice: 2200,
            image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80',
            icon: 'fa-plug',
            stars: 4.4,
            ratingCount: 59,
            stock: 18,
            description: 'Reliable cable solution for indoor and outdoor installations with durable insulation.',
            specs: ['Weatherproof', 'High Durability', 'Safe Wiring', 'Flexible Use']
        },
        {
            id: 6,
            name: 'Eco Matte Paint Duo',
            category: 'Offers',
            price: 3999,
            oldPrice: 4800,
            image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80',
            icon: 'fa-paint-roller',
            stars: 4.5,
            ratingCount: 67,
            stock: 12,
            description: 'A budget-friendly pair of durable paints ideal for fresh, modern interiors.',
            specs: ['Eco Friendly', 'Fast Dry', 'Low Odor', 'Excellent Coverage']
        }
    ];

    let cart = JSON.parse(localStorage.getItem('usman_brothers_cart') || '[]');
    let wishlist = new Set(JSON.parse(localStorage.getItem('usman_brothers_wishlist') || '[]'));
    let currentCategory = 'all';
    let searchQuery = '';
    let currentSort = 'featured';
    let activeModalProduct = null;
    let products = JSON.parse(localStorage.getItem('usman_brothers_products') || 'null') || defaultProducts;
    let siteSettings = JSON.parse(localStorage.getItem('usman_brothers_site_settings') || 'null') || {
        title: 'Usman & Brothers – Paint, Sanitary & Electrical',
        heroDescription: 'Explore architectural finishes, high-coverage eco-paints, sanitary wares, and smart electrical fittings.'
    };
    let adminImageFiles = [];
    const ADMIN_PASSWORD = 'usman2026';
    let listenersBound = false;
    const hasSupabaseConfig = Boolean(
        window.SUPABASE_URL &&
        window.SUPABASE_ANON_KEY &&
        !String(window.SUPABASE_URL).includes('YOUR_PROJECT_REF') &&
        !String(window.SUPABASE_ANON_KEY).includes('YOUR_SUPABASE_ANON_KEY')
    );
    let supabaseClient = null;
    let dataSource = 'local';

    if (window.supabase && hasSupabaseConfig) {
        try {
            supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
            dataSource = 'supabase';
        } catch (error) {
            console.warn('Supabase client initialization failed:', error);
            supabaseClient = null;
            dataSource = 'local';
        }
    }

    const productGrid = document.getElementById('productGrid');
    const productCountEl = document.getElementById('productCount');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const categoryNav = document.getElementById('categoryNav');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalPriceEl = document.getElementById('cartTotalPrice');
    const cartBadge = document.getElementById('cartBadge');
    const modalOverlay = document.getElementById('modalOverlay');
    const toastContainer = document.getElementById('toastContainer');
    const isStorePage = Boolean(productGrid && productCountEl && searchInput && sortSelect && categoryNav);
    const isAdminPage = Boolean(document.getElementById('adminDashboard'));

    function formatCurrency(value) {
        const amount = Number(value) || 0;
        return `PKR ${amount.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`;
    }

    function normalizeProductForSupabase(product) {
        return {
            id: Number(product.id),
            name: product.name,
            category: product.category,
            price: Number(product.price),
            old_price: product.oldPrice ?? null,
            stock: Number(product.stock),
            description: product.description,
            image: product.image || '',
            images: Array.isArray(product.images) ? product.images : [],
            icon: product.icon || 'fa-box',
            stars: Number(product.stars || 4.5),
            rating_count: Number(product.ratingCount || 0),
            specs: Array.isArray(product.specs) ? product.specs : [],
            created_at: product.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
    }

    function normalizeProductFromSupabase(row) {
        return {
            ...row,
            id: Number(row.id),
            price: Number(row.price),
            oldPrice: row.old_price ?? null,
            stock: Number(row.stock),
            image: row.image || '',
            images: Array.isArray(row.images) ? row.images : [],
            icon: row.icon || 'fa-box',
            stars: Number(row.stars || 4.5),
            ratingCount: Number(row.rating_count || 0),
            specs: Array.isArray(row.specs) ? row.specs : []
        };
    }

    function normalizeSettingsForSupabase(settings) {
        return {
            id: 1,
            title: settings.title,
            hero_description: settings.heroDescription,
            updated_at: new Date().toISOString()
        };
    }

    function saveProducts(removedProductIds = []) {
        localStorage.setItem('usman_brothers_products', JSON.stringify(products));
        if (!supabaseClient) return;

        const syncTasks = [];
        const normalizedProducts = products.map(normalizeProductForSupabase);

        if (normalizedProducts.length) {
            syncTasks.push(supabaseClient.from('products').upsert(normalizedProducts, { onConflict: 'id' }));
        } else {
            syncTasks.push(supabaseClient.from('products').delete().neq('id', -1));
        }

        removedProductIds.forEach((productId) => {
            syncTasks.push(supabaseClient.from('products').delete().eq('id', Number(productId)));
        });

        Promise.all(syncTasks).then((results) => {
            const failures = results.filter((result) => result?.error);
            if (failures.length) {
                console.warn('Supabase products sync failed:', failures.map((result) => result.error));
            }
        }).catch((error) => {
            console.warn('Supabase products sync failed:', error);
        });
    }

    function saveSettings() {
        localStorage.setItem('usman_brothers_site_settings', JSON.stringify(siteSettings));
        if (supabaseClient) {
            supabaseClient.from('site_settings').upsert(normalizeSettingsForSupabase(siteSettings), { onConflict: 'id' }).then(({ error }) => {
                if (error) console.warn('Supabase settings sync failed:', error);
            });
        }
    }

    async function loadSupabaseData() {
        if (!supabaseClient) return;
        try {
            const [{ data: productsData, error: productsError }, { data: settingsData, error: settingsError }] = await Promise.all([
                supabaseClient.from('products').select('*').order('created_at', { ascending: false }),
                supabaseClient.from('site_settings').select('*').eq('id', 1).maybeSingle()
            ]);

            if (!productsError && Array.isArray(productsData)) {
                products = productsData.length ? productsData.map(normalizeProductFromSupabase) : [];
                localStorage.setItem('usman_brothers_products', JSON.stringify(products));
                dataSource = 'supabase';
            }

            if (!settingsError && settingsData) {
                siteSettings = {
                    title: settingsData.title || siteSettings.title,
                    heroDescription: settingsData.hero_description || siteSettings.heroDescription
                };
                localStorage.setItem('usman_brothers_site_settings', JSON.stringify(siteSettings));
                dataSource = 'supabase';
            }
        } catch (error) {
            console.warn('Supabase data loading failed:', error);
        }
    }

    async function saveOrderToSupabase(orderData) {
        if (!supabaseClient) return;
        try {
            await supabaseClient.from('orders').insert([{
                id: orderData.id,
                customer_name: orderData.customer_name,
                customer_phone: orderData.customer_phone,
                customer_email: orderData.customer_email,
                delivery_address: orderData.delivery_address,
                payment_method: orderData.payment_method,
                items: orderData.items,
                total_amount: orderData.total_amount,
                created_at: orderData.created_at
            }]);
        } catch (error) {
            console.warn('Supabase order sync failed:', error);
        }
    }

    function setupTheme() {
        const themeToggle = document.getElementById('themeToggle');
        if (!themeToggle) return;
        const isDark = localStorage.getItem('usman_brothers_dark_theme') === 'true';
        document.body.classList.toggle('dark-theme', isDark);
        themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }

    function applySiteSettings() {
        const titleEl = document.querySelector('title');
        if (titleEl) titleEl.textContent = siteSettings.title;
        const heroTitle = document.getElementById('heroTitle');
        const heroDescription = document.getElementById('heroDescription');
        if (heroTitle) heroTitle.textContent = siteSettings.title;
        if (heroDescription) heroDescription.textContent = siteSettings.heroDescription;
        const siteTitleInput = document.getElementById('siteTitleInput');
        const siteDescriptionInput = document.getElementById('siteDescriptionInput');
        if (siteTitleInput) siteTitleInput.value = siteSettings.title;
        if (siteDescriptionInput) siteDescriptionInput.value = siteSettings.heroDescription;
        saveSettings();
    }

    function toggleTheme() {
        const themeToggle = document.getElementById('themeToggle');
        const isDarkNow = document.body.classList.toggle('dark-theme');
        localStorage.setItem('usman_brothers_dark_theme', isDarkNow);
        themeToggle.innerHTML = isDarkNow ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        showToast(isDarkNow ? 'Dark mode enabled' : 'Light mode enabled', 'info');
    }

    function showToast(message, type = 'success') {
        if (!toastContainer) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        let iconClass = 'fa-check-circle';
        if (type === 'info') iconClass = 'fa-info-circle';
        if (type === 'danger') iconClass = 'fa-exclamation-circle';
        toast.innerHTML = `
            <i class="fas ${iconClass}"></i>
            <span>${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
        `;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.4s ease forwards';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    function renderProducts() {
        if (!productGrid || !productCountEl) return;
        let filtered = products.filter((p) => {
            const matchCategory = currentCategory === 'all' || (currentCategory === 'wishlist' && wishlist.has(p.id)) || p.category === currentCategory;
            const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.description.toLowerCase().includes(searchQuery.toLowerCase());
            return matchCategory && matchSearch;
        });

        if (currentSort === 'price-low') filtered.sort((a, b) => a.price - b.price);
        else if (currentSort === 'price-high') filtered.sort((a, b) => b.price - a.price);
        else if (currentSort === 'rating') filtered.sort((a, b) => b.stars - a.stars);

        productCountEl.textContent = filtered.length;

        if (!filtered.length) {
            productGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-secondary);">
                    <i class="fas fa-box-open" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p style="font-size: 1.1rem; font-weight: 500;">No products found</p>
                    <p style="font-size: 0.9rem; opacity: 0.7; margin-top: 0.2rem;">Try adjusting your filters, search term, or wishlist.</p>
                </div>`;
            return;
        }

        productGrid.innerHTML = filtered.map((p) => {
            const isWishlisted = wishlist.has(p.id) ? 'active' : '';
            const imageSrc = Array.isArray(p.images) && p.images.length ? p.images[0] : p.image;
            const inCartItem = cart.find((item) => item.productId === p.id);
            const qty = inCartItem ? inCartItem.quantity : 0;
            let starsHTML = '';
            for (let i = 1; i <= 5; i++) {
                if (i <= Math.floor(p.stars)) starsHTML += '<i class="fas fa-star"></i>';
                else if (i - 0.5 <= p.stars) starsHTML += '<i class="fas fa-star-half-alt"></i>';
                else starsHTML += '<i class="far fa-star"></i>';
            }
            const isSale = p.oldPrice !== null && p.oldPrice > p.price;
            const discountBadge = isSale ? '<span class="card-badge sale">Sale</span>' : '';
            const stockBadge = p.stock <= 5 ? `<span class="card-badge" style="background:var(--danger); color:white; left:auto; right:1rem;">Only ${p.stock} left</span>` : '';
            return `
                <div class="product-card">
                    ${discountBadge}
                    ${stockBadge}
                    <button class="wishlist-btn ${isWishlisted}" onclick="window.toggleWishlist(event, ${p.id})" aria-label="Add to wishlist">
                        <i class="fas fa-heart"></i>
                    </button>
                    <div class="product-img" onclick="window.openProductModal(${p.id})">
                        <img src="${imageSrc}" alt="${p.name}" class="product-image-el" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="fallback-icon" style="display: none; height: 100%; width: 100%; align-items: center; justify-content: center;">
                            <i class="fas ${p.icon}"></i>
                        </div>
                    </div>
                    <div class="product-info">
                        <div class="product-category">${p.category}</div>
                        <h3 class="product-name" onclick="window.openProductModal(${p.id})">${p.name}</h3>
                        <div class="product-rating">${starsHTML}<span>(${p.ratingCount})</span></div>
                        <div class="product-meta">
                            <div class="price-box">
                                <span class="price">${formatCurrency(p.price)}</span>
                                ${isSale ? `<span class="old-price">${formatCurrency(p.oldPrice)}</span>` : ''}
                            </div>
                            <button class="add-cart-btn ${qty > 0 ? 'added' : ''}" onclick="window.handleCartClick(event, ${p.id})" aria-label="Add to cart">
                                <i class="fas ${qty > 0 ? 'fa-check' : 'fa-shopping-cart'}"></i>
                            </button>
                        </div>
                    </div>
                </div>`;
        }).join('');
    }

    function updateCartUI() {
        if (!cartItemsEl || !cartTotalPriceEl || !cartBadge) return;
        localStorage.setItem('usman_brothers_cart', JSON.stringify(cart));
        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalQty;
        if (!cart.length) {
            cartItemsEl.innerHTML = '<div class="empty-cart-msg"><i class="fas fa-shopping-basket"></i><p>Your cart is empty.</p></div>';
            cartTotalPriceEl.textContent = formatCurrency(0);
            return;
        }
        let cartTotal = 0;
        cartItemsEl.innerHTML = cart.map((item) => {
            const p = products.find((product) => product.id === item.productId);
            if (!p) return '';
            const subtotal = p.price * item.quantity;
            cartTotal += subtotal;
            return `
                <li class="cart-item">
                    <div class="cart-item-img">
                        <img src="${p.image}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: var(--radius-sm);" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="fallback-icon" style="display: none; height: 100%; width: 100%; align-items: center; justify-content: center; font-size: 1.2rem;">
                            <i class="fas ${p.icon}"></i>
                        </div>
                    </div>
                    <div class="cart-item-details">
                        <span class="cart-item-name">${p.name}</span>
                        <span class="cart-item-price">${formatCurrency(p.price)} &times; ${item.quantity}</span>
                    </div>
                    <div class="cart-item-qty">
                        <button onclick="window.changeCartQty(${p.id}, -1)">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="window.changeCartQty(${p.id}, 1)">+</button>
                    </div>
                </li>`;
        }).join('');
        cartTotalPriceEl.textContent = formatCurrency(cartTotal);
    }

    function addToCart(productId, qtyToAdd) {
        const p = products.find((product) => product.id === productId);
        if (!p) return;
        const existingItem = cart.find((item) => item.productId === productId);
        const currentQtyInCart = existingItem ? existingItem.quantity : 0;
        if (currentQtyInCart + qtyToAdd > p.stock) {
            showToast(`Only ${p.stock} units available.`, 'danger');
            return;
        }
        if (existingItem) existingItem.quantity += qtyToAdd;
        else cart.push({ productId, quantity: qtyToAdd });
        updateCartUI();
        renderProducts();
        showToast(`Added ${p.name} to cart.`, 'success');
    }

    function changeCartQty(productId, amount) {
        const existingItem = cart.find((item) => item.productId === productId);
        if (!existingItem) return;
        const p = products.find((product) => product.id === productId);
        const newQty = existingItem.quantity + amount;
        if (newQty <= 0) {
            cart = cart.filter((item) => item.productId !== productId);
            showToast(`Removed ${p.name} from cart.`, 'info');
        } else if (newQty > p.stock) {
            showToast(`Only ${p.stock} units available.`, 'danger');
            return;
        } else {
            existingItem.quantity = newQty;
        }
        updateCartUI();
        renderProducts();
    }

    function toggleCart() {
        if (cartOverlay) cartOverlay.classList.toggle('active');
    }

    function closeCartOutside(e) {
        if (e.target === cartOverlay) toggleCart();
    }

    function toggleWishlist(event, productId) {
        event.stopPropagation();
        const p = products.find((product) => product.id === productId);
        if (!p) return;
        const btn = event.currentTarget;
        if (wishlist.has(productId)) {
            wishlist.delete(productId);
            btn.classList.remove('active');
            showToast(`Removed ${p.name} from wishlist.`, 'info');
        } else {
            wishlist.add(productId);
            btn.classList.add('active');
            showToast(`Added ${p.name} to wishlist.`, 'success');
        }
        localStorage.setItem('usman_brothers_wishlist', JSON.stringify(Array.from(wishlist)));
        if (currentCategory === 'wishlist') renderProducts();
    }

    function openProductModal(productId) {
        const p = products.find((product) => product.id === productId);
        if (!p) return;
        activeModalProduct = p;
        let starsHTML = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.floor(p.stars)) starsHTML += '<i class="fas fa-star"></i>';
            else if (i - 0.5 <= p.stars) starsHTML += '<i class="fas fa-star-half-alt"></i>';
            else starsHTML += '<i class="far fa-star"></i>';
        }
        modalOverlay.innerHTML = `
            <div class="modal-container">
                <button class="modal-close-btn" onclick="window.closeModal()">&times;</button>
                <div class="modal-gallery">
                    <img src="${Array.isArray(p.images) && p.images.length ? p.images[0] : p.image}" alt="${p.name}" style="max-width: 90%; max-height: 90%; object-fit: contain;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div class="fallback-icon" style="display: none; height: 100%; width: 100%; align-items: center; justify-content: center; font-size: 6rem; color: var(--text-secondary);">
                        <i class="fas ${p.icon}"></i>
                    </div>
                </div>
                <div class="modal-info">
                    <span class="category">${p.category}</span>
                    <h2 class="title">${p.name}</h2>
                    <div class="product-rating">${starsHTML}<span>(${p.ratingCount} Customer Reviews)</span></div>
                    <div class="price-tag">
                        <span class="price">${formatCurrency(p.price)}</span>
                        ${p.oldPrice ? `<span class="old-price">${formatCurrency(p.oldPrice)}</span>` : ''}
                    </div>
                    <p class="description">${p.description}</p>
                    <ul class="specs-list">
                        ${p.specs.map((spec) => `<li><i class="fas fa-check-circle"></i> ${spec}</li>`).join('')}
                        <li style="margin-top: 1rem; color: ${p.stock <= 5 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">
                            <i class="fas ${p.stock <= 5 ? 'fa-exclamation-triangle' : 'fa-cubes'}"></i>
                            ${p.stock <= 5 ? `Low Stock: Only ${p.stock} units left!` : `Available Stock: ${p.stock} units`}
                        </li>
                    </ul>
                    <div class="modal-actions">
                        <div class="quantity-selector">
                            <button onclick="window.changeModalQty(-1)">−</button>
                            <span id="modalQty">1</span>
                            <button onclick="window.changeModalQty(1)">+</button>
                        </div>
                        <button class="modal-add-btn" onclick="window.addActiveProductToCart()">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>`;
        modalOverlay.classList.add('active');
    }

    function changeModalQty(change) {
        if (!activeModalProduct) return;
        const qtyEl = document.getElementById('modalQty');
        const currentQty = parseInt(qtyEl.textContent, 10);
        const newQty = currentQty + change;
        if (newQty < 1) return;
        if (newQty > activeModalProduct.stock) {
            showToast(`Only ${activeModalProduct.stock} items left.`, 'danger');
            return;
        }
        qtyEl.textContent = newQty;
    }

    function addActiveProductToCart() {
        if (!activeModalProduct) return;
        const qtyEl = document.getElementById('modalQty');
        const qty = parseInt(qtyEl.textContent, 10);
        addToCart(activeModalProduct.id, qty);
        closeModal();
    }

    function closeModal() {
        if (modalOverlay) modalOverlay.classList.remove('active');
        activeModalProduct = null;
    }

    function closeModalOutside(e) {
        if (e.target === modalOverlay) closeModal();
    }

    function unlockAdminPanel() {
        const passwordInput = document.getElementById('adminPasswordInput');
        const enteredPassword = passwordInput ? passwordInput.value : '';
        const savedPassword = localStorage.getItem('usman_brothers_admin_password') || ADMIN_PASSWORD;
        if (enteredPassword === savedPassword) {
            sessionStorage.setItem('usman_brothers_admin_unlocked', 'true');
            const loginPanel = document.getElementById('adminLoginPanel');
            const protectedContent = document.getElementById('adminProtectedContent');
            if (loginPanel) loginPanel.style.display = 'none';
            if (protectedContent) protectedContent.style.display = 'block';
            renderAdminProductList();
            resetAdminForm();
            showToast('Admin access granted.', 'success');
        } else {
            showToast('Wrong password. Please try again.', 'danger');
        }
    }

    function handleAdminImageSelection(event) {
        const files = Array.from(event.target.files || []);
        if (!files.length) return;
        const readers = files.map((file) => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        }));
        Promise.all(readers).then((results) => {
            adminImageFiles = results;
            renderAdminImagePreview(results);
            showToast(`${results.length} image(s) ready.`, 'info');
        }).catch(() => showToast('Unable to read images.', 'danger'));
    }

    function handleAdminImagePaste(event) {
        const clipboardItems = event.clipboardData?.items || [];
        const imageItems = Array.from(clipboardItems).filter((item) => item.type.startsWith('image/'));
        if (!imageItems.length) return;
        event.preventDefault();
        const readers = imageItems.map((item) => new Promise((resolve, reject) => {
            const file = item.getAsFile();
            if (!file) return reject(new Error('No image file'));
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        }));
        Promise.all(readers).then((results) => {
            adminImageFiles = results;
            renderAdminImagePreview(results);
            showToast('Image pasted.', 'info');
        }).catch(() => showToast('Unable to read pasted image.', 'danger'));
    }

    function renderAdminImagePreview(images) {
        const preview = document.getElementById('adminImagePreview');
        if (!preview) return;
        preview.innerHTML = images.length ? images.map((src) => `<img src="${src}" alt="Preview">`).join('') : '<p style="color: var(--text-secondary);">No images selected yet.</p>';
    }

    function resetAdminForm() {
        const form = document.getElementById('productAdminForm');
        if (!form) return;
        form.reset();
        document.getElementById('productIdInput').value = '';
        document.getElementById('productPriceInput').value = '';
        document.getElementById('productOldPriceInput').value = '';
        document.getElementById('productStockInput').value = '';
        document.getElementById('productImagesInput').value = '';
        adminImageFiles = [];
        renderAdminImagePreview([]);
    }

    function handleAdminSubmit(event) {
        if (event?.preventDefault) event.preventDefault();

        const idInput = document.getElementById('productIdInput');
        const nameInput = document.getElementById('productNameInput');
        const categoryInput = document.getElementById('productCategoryInput');
        const priceInput = document.getElementById('productPriceInput');
        const oldPriceInput = document.getElementById('productOldPriceInput');
        const stockInput = document.getElementById('productStockInput');
        const descriptionInput = document.getElementById('productDescriptionInput');

        const name = nameInput?.value?.trim() || '';
        const category = categoryInput?.value?.trim() || '';
        const price = Number(priceInput?.value);
        const stock = Number(stockInput?.value);
        const description = descriptionInput?.value?.trim() || '';

        if (!name || !category || !Number.isFinite(price) || price < 0 || !Number.isFinite(stock) || stock < 0 || !description) {
            showToast('Please fill all required product fields.', 'danger');
            return;
        }

        const productData = {
            id: idInput?.value ? Number(idInput.value) : Date.now(),
            name,
            category,
            price,
            oldPrice: oldPriceInput?.value ? Number(oldPriceInput.value) : null,
            stock,
            description,
            image: adminImageFiles[0] || 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80',
            images: adminImageFiles.length ? adminImageFiles : [],
            icon: 'fa-box',
            stars: 4.5,
            ratingCount: 0,
            specs: ['Freshly added product', 'Editable from admin panel']
        };
        const existingIndex = products.findIndex((item) => item.id === productData.id);
        if (existingIndex >= 0) products[existingIndex] = productData;
        else products.unshift(productData);
        saveProducts();
        renderProducts();
        renderAdminProductList();
        resetAdminForm();
        showToast('Product saved locally.', 'success');
    }

    function deleteAdminProduct(productId) {
        if (!confirm('Delete this product?')) return;
        const removedId = Number(productId);
        products = products.filter((product) => product.id !== removedId);
        saveProducts([removedId]);
        renderProducts();
        renderAdminProductList();
        showToast('Product removed.', 'info');
    }

    function editAdminProduct(productId) {
        const product = products.find((item) => item.id === productId);
        if (!product) return;
        document.getElementById('productIdInput').value = product.id;
        document.getElementById('productNameInput').value = product.name;
        document.getElementById('productCategoryInput').value = product.category;
        document.getElementById('productPriceInput').value = product.price;
        document.getElementById('productOldPriceInput').value = product.oldPrice || '';
        document.getElementById('productStockInput').value = product.stock;
        document.getElementById('productDescriptionInput').value = product.description;
        const existingImages = Array.isArray(product.images) && product.images.length ? product.images : (product.image ? [product.image] : []);
        adminImageFiles = existingImages;
        document.getElementById('productImagesInput').value = '';
        renderAdminImagePreview(adminImageFiles);
        document.getElementById('adminDashboard').scrollIntoView({ behavior: 'smooth' });
        document.getElementById('productNameInput').focus();
    }

    function renderAdminProductList() {
        const container = document.getElementById('adminProductList');
        if (!container) return;
        if (!products.length) {
            container.innerHTML = '<div class="admin-product-item"><strong>No products yet.</strong></div>';
            return;
        }
        container.innerHTML = products.map((product) => `
            <div class="admin-product-item">
                <div>
                    <strong>${product.name}</strong>
                    <div style="color: var(--text-secondary); margin-top: 0.25rem;">${product.category} • ${formatCurrency(product.price)} • Stock ${product.stock}</div>
                </div>
                <div class="admin-product-actions">
                    <button class="admin-action-btn" onclick="window.editAdminProduct(${product.id})">Edit</button>
                    <button class="admin-action-btn danger" onclick="window.deleteAdminProduct(${product.id})">Delete</button>
                </div>
            </div>`).join('');
    }

    function clearAdminCatalog() {
        if (!confirm('Remove all products from the catalog?')) return;
        const removedProductIds = products.map((product) => Number(product.id));
        products = [];
        saveProducts(removedProductIds);
        renderProducts();
        renderAdminProductList();
        showToast('Catalog cleared.', 'info');
    }

    function saveSiteSettings() {
        const titleInput = document.getElementById('siteTitleInput');
        const descriptionInput = document.getElementById('siteDescriptionInput');
        siteSettings = {
            title: titleInput.value.trim() || 'Usman & Brothers',
            heroDescription: descriptionInput.value.trim() || 'Premium hardware and finishing solutions for modern spaces.'
        };
        applySiteSettings();
        showToast('Site settings saved.', 'success');
    }

    function generateWhatsAppMessage(orderData) {
        let msg = `*ORDER FROM USMAN & BROTHERS*\n---------------------------------\n`;
        msg += `*Name:* ${orderData.name}\n*WhatsApp:* ${orderData.phone}\n*Address:* ${orderData.address}\n*Email:* ${orderData.email || 'N/A'}\n*Payment:* ${orderData.payment === 'cod' ? 'Cash on Delivery' : 'Direct Transfer'}\n\n*ITEMS:*\n`;
        orderData.items.forEach((item) => {
            msg += `- ${item.name} x ${item.quantity} (${formatCurrency(item.subtotal)})\n`;
        });
        msg += `\n*TOTAL:* ${formatCurrency(orderData.total)}\n---------------------------------\nThank you!`;
        return encodeURIComponent(msg);
    }

    function openCheckoutModal() {
        if (!cart.length) {
            showToast('Your cart is empty.', 'danger');
            return;
        }
        toggleCart();
        let cartTotal = 0;
        const itemsSummary = cart.map((item) => {
            const p = products.find((product) => product.id === item.productId);
            if (!p) return '';
            cartTotal += p.price * item.quantity;
            return `<div>${p.name} &times; ${item.quantity} (${formatCurrency(p.price * item.quantity)})</div>`;
        }).join('');
        modalOverlay.innerHTML = `
            <div class="checkout-modal-container" onclick="event.stopPropagation()">
                <button class="modal-close-btn" onclick="window.closeModal()">&times;</button>
                <h2 class="checkout-modal-title"><i class="fas fa-shopping-bag"></i> Checkout</h2>
                <div style="background: var(--bg-tertiary); padding: 1.2rem; border-radius: var(--radius-md); font-size: 0.9rem; margin-bottom: 1.5rem; border: 1px solid var(--border-color);">
                    <div style="font-weight: 700; margin-bottom: 0.5rem; text-transform: uppercase; font-size: 0.8rem; color: var(--text-secondary);">Order Summary</div>
                    <div style="display: flex; flex-direction: column; gap: 0.4rem; max-height: 120px; overflow-y: auto; margin-bottom: 0.8rem; padding-right: 0.3rem;">${itemsSummary}</div>
                    <div style="border-top: 1px solid var(--border-color); padding-top: 0.6rem; display: flex; justify-content: space-between; font-weight: 800; font-size: 1.1rem; color: var(--text-primary);">
                        <span>Total</span>
                        <span>${formatCurrency(cartTotal)}</span>
                    </div>
                </div>
                <form class="checkout-form" id="checkoutForm" onsubmit="window.handleCheckoutSubmit(event)">
                    <div class="form-group">
                        <label for="cName">Full Name</label>
                        <input type="text" id="cName" required placeholder="Saad Usman">
                    </div>
                    <div class="form-group">
                        <label for="cPhone">WhatsApp Number</label>
                        <input type="tel" id="cPhone" required placeholder="+92 300 1234567">
                    </div>
                    <div class="form-group">
                        <label for="cEmail">Email (Optional)</label>
                        <input type="email" id="cEmail" placeholder="saad@example.com">
                    </div>
                    <div class="form-group">
                        <label for="cAddress">Delivery Address</label>
                        <input type="text" id="cAddress" required placeholder="Street 5, Sector G-11, Islamabad">
                    </div>
                    <div class="form-group">
                        <label for="cPayment">Payment</label>
                        <select id="cPayment">
                            <option value="cod">Cash on Delivery</option>
                            <option value="direct">Bank Transfer</option>
                        </select>
                    </div>
                    <button type="submit" class="checkout-submit-btn">Place Order</button>
                </form>
            </div>`;
        modalOverlay.classList.add('active');
    }

    function handleCheckoutSubmit(e) {
        e.preventDefault();
        const name = document.getElementById('cName').value.trim();
        const phone = document.getElementById('cPhone').value.trim();
        const email = document.getElementById('cEmail').value.trim();
        const address = document.getElementById('cAddress').value.trim();
        const payment = document.getElementById('cPayment').value;
        if (!name || !phone || !address) {
            showToast('Please fill all required fields.', 'danger');
            return;
        }
        let orderTotal = 0;
        const orderItems = cart.map((item) => {
            const p = products.find((product) => product.id === item.productId);
            const subtotal = p ? p.price * item.quantity : 0;
            orderTotal += subtotal;
            return { name: p ? p.name : 'Unknown', quantity: item.quantity, subtotal };
        });
        const orderData = {
            id: Date.now(),
            customer_name: name,
            customer_phone: phone,
            customer_email: email,
            delivery_address: address,
            payment_method: payment,
            items: orderItems,
            total_amount: orderTotal,
            created_at: new Date().toISOString()
        };
        const orders = JSON.parse(localStorage.getItem('usman_brothers_orders') || '[]');
        orders.push(orderData);
        localStorage.setItem('usman_brothers_orders', JSON.stringify(orders));
        saveOrderToSupabase(orderData);
        cart = [];
        localStorage.removeItem('usman_brothers_cart');
        updateCartUI();
        renderProducts();
        const modalContainer = document.querySelector('.checkout-modal-container');
        const waMessage = generateWhatsAppMessage({ name, phone, email, address, payment, items: orderItems, total: orderTotal });
        const shopWhatsAppNumber = '923001234567';
        modalContainer.innerHTML = `
            <div class="success-panel" style="padding: 1rem 0;">
                <div class="success-icon-wrapper" style="width: 70px; height: 70px; font-size: 2.2rem; margin-bottom: 1rem;">
                    <i class="fas fa-check"></i>
                </div>
                <h2 class="success-title" style="font-size: 1.6rem; margin-bottom: 0.5rem;">Order Placed!</h2>
                <p class="success-text" style="font-size: 0.9rem; margin-bottom: 1.5rem;">Thank you, <strong>${name}</strong>.</p>
                <div class="success-actions" style="display: flex; flex-direction: column; gap: 0.8rem; width: 100%; max-width: 320px; margin-bottom: 1.5rem;">
                    <a href="https://wa.me/${shopWhatsAppNumber}?text=${waMessage}" target="_blank" class="wa-confirm-btn" style="display: flex; align-items: center; justify-content: center; gap: 0.6rem; background: #25D366; color: white; padding: 0.8rem; border-radius: var(--radius-md); font-weight: 700; font-family: var(--font-title); font-size: 0.95rem; text-decoration: none; box-shadow: 0 4px 10px rgba(37, 211, 102, 0.3);">
                        <i class="fab fa-whatsapp" style="font-size: 1.2rem;"></i> Confirm via WhatsApp
                    </a>
                    <button onclick="window.print()" class="print-invoice-btn" style="display: flex; align-items: center; justify-content: center; gap: 0.6rem; background: var(--primary); color: white; padding: 0.8rem; border-radius: var(--radius-md); font-weight: 700; font-family: var(--font-title); font-size: 0.95rem; border: none; cursor: pointer; box-shadow: 0 4px 10px var(--primary-glow);">
                        <i class="fas fa-print"></i> Print Invoice
                    </button>
                </div>
                <button class="success-close-btn" onclick="window.closeModal()">Back to Store</button>
            </div>`;
        showToast('Order saved locally.', 'success');
    }

    function setupEventListeners() {
        if (listenersBound) return;
        listenersBound = true;

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.trim();
                renderProducts();
            });
        }
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                currentSort = e.target.value;
                renderProducts();
            });
        }
        if (categoryNav) {
            categoryNav.addEventListener('click', (e) => {
                const btn = e.target.closest('.category-btn');
                if (!btn) return;
                e.preventDefault();
                categoryNav.querySelectorAll('.category-btn').forEach((button) => button.classList.remove('active'));
                btn.classList.add('active');
                currentCategory = btn.dataset.category;
                renderProducts();
            });
        }
        const pasteZone = document.getElementById('productImagePasteZone');
        if (pasteZone) {
            pasteZone.addEventListener('paste', handleAdminImagePaste);
            pasteZone.addEventListener('click', () => pasteZone.focus());
        }
        const imageInput = document.getElementById('productImagesInput');
        if (imageInput) {
            imageInput.addEventListener('change', handleAdminImageSelection);
        }
        const adminForm = document.getElementById('productAdminForm');
        if (adminForm) {
            adminForm.removeAttribute('onsubmit');
            adminForm.addEventListener('submit', (event) => {
                handleAdminSubmit(event);
            });
        }
        if (isAdminPage) {
            document.addEventListener('paste', handleAdminImagePaste);
        }
    }

    async function loadData() {
        applySiteSettings();
        setupEventListeners();
        if (hasSupabaseConfig) {
            await loadSupabaseData();
        }
        if (isStorePage) {
            renderProducts();
            updateCartUI();
            setupTheme();
        }
        if (isAdminPage) {
            renderAdminProductList();
            resetAdminForm();
            const titleInput = document.getElementById('siteTitleInput');
            const descInput = document.getElementById('siteDescriptionInput');
            if (titleInput) titleInput.value = siteSettings.title;
            if (descInput) descInput.value = siteSettings.heroDescription;
        }
        showToast(dataSource === 'supabase' ? 'Connected to Supabase and synced data.' : 'Basic storefront features restored.', 'success');
    }

    document.addEventListener('DOMContentLoaded', () => {
        loadData();
        if (isAdminPage) {
            const loginPanel = document.getElementById('adminLoginPanel');
            const protectedContent = document.getElementById('adminProtectedContent');
            const unlocked = sessionStorage.getItem('usman_brothers_admin_unlocked') === 'true';
            if (unlocked) {
                if (loginPanel) loginPanel.style.display = 'none';
                if (protectedContent) protectedContent.style.display = 'block';
            } else {
                if (loginPanel) loginPanel.style.display = 'flex';
                if (protectedContent) protectedContent.style.display = 'none';
            }
        }
        if (isStorePage) {
            setupTheme();
        } else if (document.getElementById('themeToggle')) {
            setupTheme();
        }
    });

    window.unlockAdminPanel = unlockAdminPanel;
    window.clearAdminCatalog = clearAdminCatalog;
    window.handleAdminSubmit = handleAdminSubmit;
    window.resetAdminForm = resetAdminForm;
    window.editAdminProduct = editAdminProduct;
    window.deleteAdminProduct = deleteAdminProduct;
    window.saveSiteSettings = saveSiteSettings;
    window.toggleTheme = toggleTheme;
    window.toggleCart = toggleCart;
    window.closeCartOutside = closeCartOutside;
    window.toggleWishlist = toggleWishlist;
    window.openProductModal = openProductModal;
    window.changeModalQty = changeModalQty;
    window.addActiveProductToCart = addActiveProductToCart;
    window.closeModal = closeModal;
    window.closeModalOutside = closeModalOutside;
    window.openCheckoutModal = openCheckoutModal;
    window.handleCheckoutSubmit = handleCheckoutSubmit;
    window.handleCartClick = (event, productId) => {
        event.stopPropagation();
        addToCart(productId, 1);
    };
    window.changeCartQty = changeCartQty;
    window.addToCart = addToCart;
    window.showToast = showToast;
})();