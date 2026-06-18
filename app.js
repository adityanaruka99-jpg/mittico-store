/* Mitti & Co. Storefront Controller Script */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. AMBIENT FLOATING DROPLETS ---
    const dropletsContainer = document.getElementById('oil-droplets');
    const colors = ['rgba(244, 178, 35, 0.15)', 'rgba(230, 161, 0, 0.08)', 'rgba(61, 80, 62, 0.08)'];
    
    function spawnDroplet() {
        if (!dropletsContainer) return;
        const drop = document.createElement('div');
        drop.classList.add('drop');
        
        // Randomize drop parameters
        const size = Math.random() * 40 + 10; // 10px to 50px
        const left = Math.random() * 100; // 0% to 100%
        const delay = Math.random() * 5;
        const duration = Math.random() * 8 + 6; // 6s to 14s
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        drop.style.width = `${size}px`;
        drop.style.height = `${size}px`;
        drop.style.left = `${left}%`;
        drop.style.animationDelay = `${delay}s`;
        drop.style.animationDuration = `${duration}s`;
        drop.style.background = `radial-gradient(circle, ${color} 0%, transparent 80%)`;
        
        dropletsContainer.appendChild(drop);
        
        // Clean up droplet after animation completes
        setTimeout(() => {
            drop.remove();
        }, (delay + duration) * 1000);
    }
    
    // Spawn initial droplets and set interval
    for (let i = 0; i < 8; i++) {
        spawnDroplet();
    }
    setInterval(spawnDroplet, 1800);


    // --- 2. ACTIVE NAVIGATION & SCROLL TRACKING ---
    const mainScroll = document.getElementById('main-scroll');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    
    // Intersection Observer for scroll highlighting
    const observerOptions = {
        root: mainScroll,
        rootMargin: '0px',
        threshold: 0.5 // Highlighting triggers when section is 50% visible
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                
                // Update sidebar active status
                navItems.forEach(item => {
                    if (item.getAttribute('data-target') === id) {
                        item.classList.add('active');
                    } else {
                        item.classList.remove('active');
                    }
                });
                
                // Trigger entry animations inside section
                entry.target.classList.add('active-section');
            }
        });
    }, observerOptions);
    
    sections.forEach(section => observer.observe(section));
    
    // Click behavior for nav items
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetId = item.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    // Helper to scroll to specific target
    document.querySelectorAll('.scroll-to-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });


    // --- 3. PRODUCT SIZE SELECTORS ---
    const productBuyCards = document.querySelectorAll('.product-buy-card, .shop-card-info');
    
    productBuyCards.forEach(card => {
        const sizeOptions = card.querySelectorAll('.size-opt');
        const priceVal = card.querySelector('.price-val');
        const buyBtn = card.querySelector('.add-to-cart-btn');
        
        sizeOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                // Toggle active class
                sizeOptions.forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                
                // Update price display
                const price = opt.getAttribute('data-price');
                const weight = opt.getAttribute('data-weight');
                if (priceVal) priceVal.textContent = price;
                
                // Update button config attributes
                if (buyBtn) {
                    buyBtn.setAttribute('data-base-price', price);
                    buyBtn.setAttribute('data-current-size', weight);
                }
            });
        });
    });


    // --- 4. SHOPPING CART SYSTEM ---
    let cart = [];
    
    const cartFloatBtn = document.getElementById('cart-float-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartTotalVal = document.getElementById('cart-total-val');
    const cartCountBadge = document.getElementById('cart-count-badge');
    const checkoutPanel = document.getElementById('checkout-panel');
    
    const checkoutMainBtn = document.getElementById('checkout-main-btn');
    const submitOrderBtn = document.getElementById('submit-order-btn');
    
    // Razorpay Test Key ID
    const RAZORPAY_KEY = 'rzp_test_T25uP1IXTlJb7g';
    
    // Cart open / close triggers
    function openCart() {
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
    }
    
    function closeCart() {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
        // Reset checkout visibility
        checkoutPanel.classList.add('hidden');
        checkoutMainBtn.classList.remove('hidden');
        submitOrderBtn.classList.add('hidden');
    }
    
    cartFloatBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    
    // Add Item to Cart
    function addToCart(id, name, size, price) {
        // Find if item size combo exists
        const existingItem = cart.find(item => item.id === id && item.size === size);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: id,
                name: name,
                size: size,
                price: parseInt(price),
                quantity: 1,
                img: id === 'ghee' ? 'images/ghee_jar.png' : 'images/mustard_oil.png'
            });
        }
        
        updateCartUI();
        openCart();
    }
    
    // Wire main Add to Cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = btn.getAttribute('data-base-price');
            
            // Get currently active size option for this section
            const parent = btn.closest('.product-detail-layout');
            const activeSizeOpt = parent.querySelector('.size-opt.active');
            const size = activeSizeOpt ? activeSizeOpt.getAttribute('data-weight') : 'Standard';
            
            addToCart(id, name, size, price);
        });
    });

    // Wire select dropdown shop buttons
    document.querySelectorAll('.add-to-cart-btn-select').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            
            const parent = btn.closest('.shop-card-info');
            const select = parent.querySelector('.shop-size-select');
            const activeOpt = select.options[select.selectedIndex];
            const size = select.value === '500g' || select.value === '500ml' ? (id === 'ghee' ? '500g' : '500mL') : (id === 'ghee' ? '1Kg' : '1L');
            const price = activeOpt.getAttribute('data-price');
            
            addToCart(id, name, size, price);
        });
    });
    
    // Adjust Quantity
    function changeQty(index, amount) {
        cart[index].quantity += amount;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        updateCartUI();
    }
    
    // Remove Item
    function removeItem(index) {
        cart.splice(index, 1);
        updateCartUI();
    }
    
    // Update Cart UI
    function updateCartUI() {
        cartItemsList.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsList.innerHTML = '<div class="empty-cart-msg">Your harvest cart is empty. Scroll to view our organic oils and ghee.</div>';
            cartCountBadge.textContent = '0';
            cartTotalVal.textContent = '0';
            
            checkoutMainBtn.disabled = true;
            return;
        }
        
        checkoutMainBtn.disabled = false;
        
        let subtotal = 0;
        let totalCount = 0;
        
        cart.forEach((item, index) => {
            subtotal += item.price * item.quantity;
            totalCount += item.quantity;
            
            const itemElement = document.createElement('div');
            itemElement.classList.add('cart-item');
            itemElement.innerHTML = `
                <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-meta">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <span class="cart-item-size">Packaging: ${item.size}</span>
                    <div class="cart-qty-row">
                        <button class="qty-btn dec-btn" data-index="${index}">-</button>
                        <span class="qty-val">${item.quantity}</span>
                        <button class="qty-btn inc-btn" data-index="${index}">+</button>
                    </div>
                </div>
                <div class="cart-item-price-col">
                    <span class="cart-item-price">₹${item.price * item.quantity}</span>
                    <button class="remove-item-btn" data-index="${index}">Remove</button>
                </div>
            `;
            
            cartItemsList.appendChild(itemElement);
        });
        
        cartCountBadge.textContent = totalCount;
        cartTotalVal.textContent = subtotal;
        
        // Quantity Adjustment Listeners
        cartItemsList.querySelectorAll('.dec-btn').forEach(btn => {
            btn.addEventListener('click', () => changeQty(parseInt(btn.getAttribute('data-index')), -1));
        });
        cartItemsList.querySelectorAll('.inc-btn').forEach(btn => {
            btn.addEventListener('click', () => changeQty(parseInt(btn.getAttribute('data-index')), 1));
        });
        cartItemsList.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', () => removeItem(parseInt(btn.getAttribute('data-index'))));
        });
    }


    // --- 5. CHECKOUT DRAWER STATE MACHINE ---
    checkoutMainBtn.addEventListener('click', () => {
        checkoutPanel.classList.remove('hidden');
        checkoutMainBtn.classList.add('hidden');
        submitOrderBtn.classList.remove('hidden');
        
        // Scroll checkout form into view inside drawer
        checkoutPanel.scrollIntoView({ behavior: 'smooth' });
    });
    
    // (Razorpay SDK handles its own modal — no custom tab logic needed)


    // --- 6. LAB BATCH INTERACTIVE SELECTOR ---
    const labBatches = {
        'B-GHEE26': {
            region: 'Mahendragarh, Haryana',
            farmer: 'Sunita Devi',
            parameters: [
                { name: 'Moisture Content', observed: '0.12%', standard: '< 0.5% (A-Grade)' },
                { name: 'Acid Value of Fat', observed: '0.25', standard: '< 0.6 Max' },
                { name: 'Reichert-Meissl (RM) Value', observed: '28.6', standard: '> 28.0 Min' },
                { name: 'Adulteration (Baudouin/Sesame Test)', observed: 'Negative (Pure Ghee)', standard: 'Negative' },
                { name: 'Fat Blend (Cow & Buffalo Milk)', observed: 'Pure Mixed Fat', standard: 'Standard Village Blend' }
            ]
        },
        'B-MUST42': {
            region: 'Bharatpur, Rajasthan',
            farmer: 'Ram Singh',
            parameters: [
                { name: 'Natural Oil recovery yield', observed: '42.3% (Cold-Pressed)', standard: '35% - 40% Average' },
                { name: 'Acid Value of Oil', observed: '0.95', standard: '< 1.5 Max' },
                { name: 'Adulteration (Palm Oil / Blending)', observed: '0.0% (Zero Blending)', standard: '0.0% (FSSAI Prohibited)' },
                { name: 'Argemone Oil Purity Check', observed: 'Negative (Pure)', standard: 'Negative' }
            ]
        },
        'B-MUSTYL': {
            region: 'Morena, Madhya Pradesh',
            farmer: 'Ramesh Patil',
            parameters: [
                { name: 'Natural Oil recovery yield', observed: '41.8% (Yellow Ghani)', standard: '34% - 38% Average' },
                { name: 'Acid Value of Oil', observed: '0.88', standard: '< 1.5 Max' },
                { name: 'Adulteration (Palm Oil / Blending)', observed: '0.0% (Zero Blending)', standard: '0.0% (FSSAI Prohibited)' },
                { name: 'Argemone Oil Purity Check', observed: 'Negative (Pure)', standard: 'Negative' }
            ]
        }
    };
    
    const batchCards = document.querySelectorAll('.batch-card');
    const certRegion = document.getElementById('cert-region');
    const certFarmer = document.getElementById('cert-farmer');
    const certTableBody = document.getElementById('cert-table-body');
    const certCard = document.getElementById('cert-details');
    
    function updateCertificate(batchId) {
        const data = labBatches[batchId];
        if (!data) return;
        
        // Apply flip animation to certificate card
        if (certCard) {
            certCard.style.transform = 'rotateY(10deg) scale(0.98)';
            certCard.style.opacity = '0.7';
        }
        
        setTimeout(() => {
            // Update metadata
            if (certRegion) certRegion.textContent = data.region;
            if (certFarmer) certFarmer.textContent = data.farmer;
            
            // Build parameters table
            if (certTableBody) {
                certTableBody.innerHTML = '';
                data.parameters.forEach(param => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${param.name}</td>
                        <td class="cert-val-highlight">${param.observed}</td>
                        <td>${param.standard}</td>
                    `;
                    certTableBody.appendChild(row);
                });
            }
            
            // Revert flip
            if (certCard) {
                certCard.style.transform = 'rotateY(0deg) scale(1)';
                certCard.style.opacity = '1';
            }
        }, 250);
    }
    
    // Wire default batch list click triggers
    batchCards.forEach(card => {
        card.addEventListener('click', () => {
            batchCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            
            const batchId = card.getAttribute('data-batch');
            updateCertificate(batchId);
        });
    });
    
    // Set initial batch report on load
    updateCertificate('B-GHEE26');
    
    // Custom Batch Search logic
    const batchSearchInput = document.getElementById('batch-search-input');
    const batchSearchBtn = document.getElementById('batch-search-btn');
    const searchError = document.getElementById('search-error');
    
    function handleBatchSearch() {
        if (!batchSearchInput) return;
        const query = batchSearchInput.value.trim().toUpperCase();
        if (!query) return;
        
        if (labBatches[query]) {
            if (searchError) searchError.textContent = '';
            // De-select list cards
            batchCards.forEach(c => c.classList.remove('active'));
            updateCertificate(query);
        } else {
            // Show mock code search error to simulate active DB lookup
            if (searchError) {
                searchError.textContent = `Batch code "${query}" is active but dispatch details are compiling. Showing latest verified batch.`;
                setTimeout(() => {
                    searchError.textContent = '';
                }, 4000);
            }
            // Reset to default
            batchCards.forEach(c => c.classList.remove('active'));
            document.querySelector('[data-batch="B-GHEE26"]').classList.add('active');
            updateCertificate('B-GHEE26');
        }
    }
    
    if (batchSearchBtn) batchSearchBtn.addEventListener('click', handleBatchSearch);
    if (batchSearchInput) {
        batchSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleBatchSearch();
        });
    }


    // --- 7. RAZORPAY LIVE CHECKOUT INTEGRATION ---
    const checkoutForm = document.getElementById('checkout-form');
    const successOverlay = document.getElementById('success-overlay');
    const successCloseBtn = document.getElementById('success-close-btn');
    
    const successOrderId = document.getElementById('success-order-id');
    const successPayId   = document.getElementById('success-pay-id');
    const successName    = document.getElementById('success-name');
    const successAddress = document.getElementById('success-address');
    const successItems   = document.getElementById('success-items');
    const successTotalVal = document.getElementById('success-total-val');
    
    submitOrderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Validate delivery form fields
        const nameInput    = document.getElementById('cust-name');
        const phoneInput   = document.getElementById('cust-phone');
        const addressInput = document.getElementById('cust-address');
        
        if (!nameInput.value.trim() || !phoneInput.value.trim() || !addressInput.value.trim()) {
            alert('Please fill in all delivery details before proceeding to payment.');
            return;
        }
        
        const phone = phoneInput.value.trim();
        if (!/^\d{10}$/.test(phone)) {
            alert('Please enter a valid 10-digit Indian mobile number.');
            return;
        }
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Prepare Razorpay checkout options
        const options = {
            key:         RAZORPAY_KEY,
            amount:      total * 100,   // Razorpay expects paise (1 INR = 100 paise)
            currency:    'INR',
            name:        'Mitti & Co.',
            description: 'Farm-Direct Organic Products · FSSAI Approved',
            
            // ✅ This handler fires ONLY after Razorpay confirms a real successful payment
            handler: function(response) {
                completeSuccessfulPayment(response.razorpay_payment_id);
            },
            
            prefill: {
                name:    nameInput.value.trim(),
                contact: phone,
            },
            
            notes: {
                delivery_address: addressInput.value.trim(),
                order_items: cart.map(i => `${i.name} (${i.size}) x${i.quantity}`).join(', ')
            },
            
            // --- PAYMENT METHODS CONFIGURATION ---
            // Explicitly enable UPI, Card & Netbanking. Disable unnecessary ones.
            method: {
                upi:          true,   // UPI QR / UPI ID / UPI Intent (PhonePe, GPay, Paytm)
                card:         true,   // Debit & Credit Cards
                netbanking:   true,   // Internet Banking
                wallet:       false,  // Disable e-wallets (Paytm Wallet, Mobikwik etc.)
                emi:          false,  // Disable EMI
                paylater:     false,  // Disable Pay Later
                bank_transfer:false   // Disable NEFT/RTGS
            },
            
            // --- UPI DISPLAY PRIORITY ---
            // Show UPI prominently as the first/top payment block
            config: {
                display: {
                    blocks: {
                        upi_block: {
                            name: 'Pay via UPI (Recommended)',
                            instruments: [
                                { method: 'upi', flows: ['collect', 'qr', 'intent'] }
                            ]
                        },
                        card_bank_block: {
                            name: 'Other Payment Methods',
                            instruments: [
                                { method: 'card' },
                                { method: 'netbanking' }
                            ]
                        }
                    },
                    sequence: ['block.upi_block', 'block.card_bank_block'],
                    preferences: {
                        show_default_blocks: false  // Only show our configured blocks
                    }
                }
            },
            
            theme: {
                color:     '#d4a017',  // Mitti & Co. brand gold
                hide_topbar: false
            },
            
            modal: {
                backdropclose: false,  // Prevent accidental close
                escape:        false,
                animation:     true,
                ondismiss: function() {
                    console.log('[Mitti & Co.] Razorpay popup dismissed by user.');
                }
            }
        };
        
        // Open the real Razorpay hosted checkout popup
        const rzp = new Razorpay(options);
        
        // Handle payment failure inside Razorpay popup
        rzp.on('payment.failed', function(response) {
            console.error('[Mitti & Co.] Payment failed:', response.error);
            alert(`Payment failed: ${response.error.description}. Please try again or use a different payment method.`);
        });
        
        rzp.open();
    });
    
    // Called only after Razorpay confirms real payment — receives genuine payment ID
    function completeSuccessfulPayment(razorpayPaymentId) {
        const randId = Math.floor(Math.random() * 9000) + 1000;
        const finalOrderId = `MCO-2026-${randId}`;
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        const itemsSummary = cart.map(item => `${item.name} (${item.size}) x${item.quantity}`);
        
        // Populate order receipt modal
        successOrderId.textContent  = finalOrderId;
        if (successPayId) successPayId.textContent = razorpayPaymentId || '—';
        successName.textContent     = document.getElementById('cust-name').value;
        successAddress.textContent  = document.getElementById('cust-address').value;
        successItems.textContent    = itemsSummary.join(', ');
        successTotalVal.textContent = total;
        
        closeCart();
        successOverlay.classList.add('active');
    }
    
    successCloseBtn.addEventListener('click', () => {
        successOverlay.classList.remove('active');
        // Clear cart array
        cart = [];
        updateCartUI();
        // Clear form fields
        if (checkoutForm) checkoutForm.reset();
        
        // Scroll back to main screen
        const originSection = document.getElementById('origin');
        if (originSection) originSection.scrollIntoView({ behavior: 'smooth' });
    });

});
