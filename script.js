(function() {
    'use strict';
    
    // ===== КОНФИГУРАЦИЯ =====
    const CONFIG = {
        WHATSAPP_NUMBER: '79886066777',
        STORAGE_KEY: 'wowtelo_cart',
        WORKING_HOURS: { start: 10, end: 20 },
        TOAST_DURATION: 2500
    };
    
    // ===== ДАННЫЕ УСЛУГ =====
    const SERVICES_DATA = {
        face: [
            { name: "Лоб", price: 590 },
            { name: "Подбородок", price: 290 },
            { name: "Шея полностью", price: 890 },
            { name: "Верхняя губа", price: 290 },
            { name: "Бакенбарды", price: 390 },
            { name: "Межбровье", price: 290 },
            { name: "Щёки", price: 690 },
            { name: "Лицо полностью", price: 1990 }
        ],
        arms: [
            { name: "Подмышки", price: 790 },
            { name: "Ручки до локтя", price: 1290 },
            { name: "Ручки выше локтя", price: 1290 },
            { name: "Ручки полностью", price: 1990 }
        ],
        body: [
            { name: "Ареолы", price: 290 },
            { name: "Грудь", price: 590 },
            { name: "Белая линия животика", price: 390 },
            { name: "Животик полностью", price: 1990 }
        ],
        bikini: [
            { name: "Бикини classic", price: 1190 },
            { name: "Бикини среднее", price: 1690 },
            { name: "Бикини TOTAL", price: 1990 }
        ],
        back: [
            { name: "Поясничная зона", price: 790 },
            { name: "Спина полностью", price: 2290 },
            { name: "Меж ягодичная зона", price: 790 },
            { name: "Ягодицы", price: 990 }
        ],
        legs: [
            { name: "Бёдра", price: 2490 },
            { name: "Голени", price: 1990 },
            { name: "Ножки полностью", price: 3990 }
        ]
    };
    
    // ===== БЕЗОПАСНОСТЬ =====
    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = String(str);
        return div.innerHTML;
    }
    
    // ===== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ =====
    let cart = [];
    let isSubmitting = false;
    
    // ===== DOM ЭЛЕМЕНТЫ =====
    const cartList = document.getElementById('cart-items');
    const totalSpan = document.getElementById('total-price');
    const sendBtn = document.getElementById('send-whatsapp');
    const searchInput = document.getElementById('searchServices');
    const priceFilter = document.getElementById('priceFilter');
    const clearCartBtn = document.getElementById('clearCart');
    
    // ===== LOCALSTORAGE =====
    function saveCartToLocalStorage() {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(cart));
        } catch (e) {
            console.warn('localStorage error:', e);
        }
    }
    
    function loadCartFromLocalStorage() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) cart = parsed;
                updateCartUI();
                updateMinicart();
            }
        } catch (e) {
            console.warn('Failed to load cart:', e);
        }
    }
    
    // ===== TOAST =====
    function showToast(message, isError = false) {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = 'custom-toast' + (isError ? ' custom-toast--error' : '');
        toast.textContent = message;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, CONFIG.TOAST_DURATION);
    }
    
    function generateUniqueId() {
        return Date.now() + '-' + Math.random().toString(36).substring(2, 9);
    }
    
    // ===== ОТРИСОВКА УСЛУГ =====
    function renderServiceGrid(containerId, items) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = '';
        items.forEach(service => {
            const card = document.createElement('div');
            card.className = 'service-card';
            card.dataset.name = service.name;
            card.dataset.price = service.price;
            
            const nameSpan = document.createElement('span');
            nameSpan.className = 'service-name';
            nameSpan.textContent = service.name;
            
            const priceSpan = document.createElement('span');
            priceSpan.className = 'service-price';
            priceSpan.textContent = service.price.toLocaleString() + ' ₽';
            
            const button = document.createElement('button');
            button.className = 'add-to-cart';
            button.dataset.name = service.name;
            button.dataset.price = service.price;
            button.textContent = 'Выбрать';
            
            card.appendChild(nameSpan);
            card.appendChild(priceSpan);
            card.appendChild(button);
            container.appendChild(card);
        });
    }
    
    renderServiceGrid('cat-face', SERVICES_DATA.face);
    renderServiceGrid('cat-arms', SERVICES_DATA.arms);
    renderServiceGrid('cat-body', SERVICES_DATA.body);
    renderServiceGrid('cat-bikini', SERVICES_DATA.bikini);
    renderServiceGrid('cat-back', SERVICES_DATA.back);
    renderServiceGrid('cat-legs', SERVICES_DATA.legs);
    
    // ===== КОРЗИНА =====
    function addToCart(name, price, buttonElement) {
        const newItem = { id: generateUniqueId(), name: String(name), price: Number(price) };
        cart.push(newItem);
        updateCartUI();
        saveCartToLocalStorage();
        
        if (buttonElement) {
            buttonElement.style.transform = 'scale(0.95)';
            setTimeout(() => { if (buttonElement) buttonElement.style.transform = ''; }, 150);
        }
        showToast(`✓ ${name} добавлена`);
    }
    
    function updateCartUI() {
        if (!cartList) return;
        
        cartList.innerHTML = '';
        
        if (cart.length === 0) {
            const emptyLi = document.createElement('li');
            emptyLi.style.textAlign = 'center';
            emptyLi.style.color = '#888';
            emptyLi.style.padding = '1rem';
            emptyLi.textContent = 'Корзина пуста';
            cartList.appendChild(emptyLi);
            if (totalSpan) totalSpan.textContent = '0';
            updateMinicart();
            return;
        }
        
        let total = 0;
        cart.forEach(item => {
            total += item.price;
            const li = document.createElement('li');
            const nameSpan = document.createElement('span');
            nameSpan.textContent = item.name;
            const actionsDiv = document.createElement('div');
            actionsDiv.style.display = 'flex';
            actionsDiv.style.alignItems = 'center';
            actionsDiv.style.gap = '8px';
            const priceSpan = document.createElement('span');
            priceSpan.style.color = 'var(--gold)';
            priceSpan.style.fontWeight = '600';
            priceSpan.textContent = item.price.toLocaleString() + ' ₽';
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-item';
            removeBtn.dataset.id = item.id;
            removeBtn.textContent = '✖';
            actionsDiv.appendChild(priceSpan);
            actionsDiv.appendChild(removeBtn);
            li.appendChild(nameSpan);
            li.appendChild(actionsDiv);
            cartList.appendChild(li);
        });
        
        if (totalSpan) totalSpan.textContent = total.toLocaleString();
        
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.dataset.id;
                const index = cart.findIndex(item => item.id === id);
                if (index !== -1) {
                    const removed = cart[index];
                    cart.splice(index, 1);
                    updateCartUI();
                    saveCartToLocalStorage();
                    showToast(`✖ ${removed.name} удалена`);
                }
            });
        });
        
        updateMinicart();
    }
    
    function clearCart() {
        if (cart.length === 0) {
            showToast('Корзина уже пуста');
            return;
        }
        cart = [];
        updateCartUI();
        saveCartToLocalStorage();
        showToast('Корзина очищена');
    }
    
    if (clearCartBtn) clearCartBtn.addEventListener('click', () => clearCart());
    
    // ===== ДОБАВЛЕНИЕ В КОРЗИНУ =====
    document.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-to-cart');
        if (addBtn) {
            e.preventDefault();
            const card = addBtn.closest('.service-card');
            if (card) {
                const name = addBtn.dataset.name || card.dataset.name;
                const price = parseInt(addBtn.dataset.price || card.dataset.price);
                if (name && !isNaN(price)) addToCart(name, price, addBtn);
            }
        }
    });
    
    // ===== ФИЛЬТРАЦИЯ =====
    function filterServices() {
        const searchTerm = searchInput?.value.toLowerCase().trim() || '';
        const filterValue = priceFilter?.value || 'all';
        
        document.querySelectorAll('.service-card').forEach(card => {
            const nameSpan = card.querySelector('.service-name');
            const name = nameSpan?.textContent.toLowerCase() || '';
            const price = parseInt(card.dataset.price) || 0;
            let show = true;
            
            if (searchTerm && !name.includes(searchTerm)) show = false;
            if (show && filterValue !== 'all') {
                switch(filterValue) {
                    case '0-500': show = price < 500; break;
                    case '500-1000': show = price >= 500 && price < 1000; break;
                    case '1000-2000': show = price >= 1000 && price < 2000; break;
                    case '2000+': show = price >= 2000; break;
                }
            }
            card.style.display = show ? 'flex' : 'none';
        });
    }
    
    if (searchInput) searchInput.addEventListener('input', filterServices);
    if (priceFilter) priceFilter.addEventListener('change', filterServices);
    
    // ===== ОТПРАВКА В WHATSAPP =====
    async function sendOrderToWhatsApp() {
        if (isSubmitting) return;
        if (cart.length === 0) {
            showToast('✨ Добавьте услуги в корзину ✨');
            return;
        }
        
        isSubmitting = true;
        if (sendBtn) {
            sendBtn.classList.add('loading');
            sendBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Отправка...';
        }
        
        try {
            const dateInput = document.getElementById('bookingDate');
            const timeSelect = document.getElementById('bookingTime');
            const dateValue = dateInput?.value;
            const timeValue = timeSelect?.value;
            
            let datetimeStr = '';
            if (dateValue && timeValue) {
                const [y, m, d] = dateValue.split('-');
                const formattedDate = `${d}.${m}.${y}`;
                datetimeStr = `\n📅 *Желаемая дата:* ${formattedDate}\n⏰ *Желаемое время:* ${timeValue}`;
            } else {
                datetimeStr = '\n⏳ *Желаемая дата/время:* не указано';
            }
            
            let servicesList = '';
            cart.forEach(item => { servicesList += `└ ✨ ${item.name} — ${item.price.toLocaleString()} ₽\n`; });
            const total = cart.reduce((s, i) => s + i.price, 0);
            const now = new Date();
            const currentDate = `${now.getDate().toString().padStart(2,'0')}.${(now.getMonth()+1).toString().padStart(2,'0')}.${now.getFullYear()}`;
            const currentTime = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
            
            const message = `🌟 *ПРЕДЗАПИСЬ W.O.W.TELO* 🌟\n\n━━━━━━━━━━━━━━━━━━━━\n🕒 *Заявка создана:* ${currentDate} ${currentTime}${datetimeStr}\n━━━━━━━━━━━━━━━━━━━━\n\n📋 *Услуги:*\n${servicesList}\n💰 *Итого:* ${total.toLocaleString()} ₽\n\n────────── ✨ ──────────\n✅ *Уточните, пожалуйста, сможете ли принять в это время?*`;
            
            window.open(`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
            showToast('✅ Заявка отправлена! Мастер свяжется');
        } catch (error) {
            showToast('❌ Ошибка отправки', true);
        } finally {
            isSubmitting = false;
            if (sendBtn) {
                sendBtn.classList.remove('loading');
                sendBtn.innerHTML = '<i class="fab fa-whatsapp"></i> Отправить заявку в WhatsApp';
            }
        }
    }
    
    if (sendBtn) sendBtn.addEventListener('click', (e) => { e.preventDefault(); sendOrderToWhatsApp(); });
    
    // ===== МИНИ-КОРЗИНА =====
    const floatingMinicart = document.getElementById('floatingMinicart');
    const minicartCount = document.getElementById('minicartCount');
    const minicartTotal = document.getElementById('minicartTotal');
    const minicartItems = document.getElementById('minicartItems');
    const viewFullCart = document.getElementById('viewFullCart');
    const miniCheckout = document.getElementById('minicartCheckoutBtn');
    const minicartClose = document.getElementById('minicartClose');
    
    function updateMinicart() {
        if (minicartCount) minicartCount.textContent = cart.length;
        const total = cart.reduce((s, i) => s + i.price, 0);
        if (minicartTotal) minicartTotal.textContent = total.toLocaleString() + ' ₽';
        if (!minicartItems) return;
        
        minicartItems.innerHTML = '';
        if (cart.length === 0) {
            const emptyLi = document.createElement('li');
            emptyLi.style.textAlign = 'center';
            emptyLi.style.color = '#888';
            emptyLi.style.padding = '0.5rem';
            emptyLi.textContent = 'Корзина пуста';
            minicartItems.appendChild(emptyLi);
        } else {
            cart.forEach(item => {
                const li = document.createElement('li');
                const nameSpan = document.createElement('span');
                nameSpan.textContent = item.name;
                const priceSpan = document.createElement('span');
                priceSpan.style.color = 'var(--gold)';
                priceSpan.textContent = item.price.toLocaleString() + ' ₽';
                li.appendChild(nameSpan);
                li.appendChild(priceSpan);
                minicartItems.appendChild(li);
            });
        }
    }
    
    if (floatingMinicart) {
        floatingMinicart.addEventListener('click', (e) => { e.stopPropagation(); floatingMinicart.classList.toggle('active'); });
        document.addEventListener('click', () => floatingMinicart.classList.remove('active'));
        if (minicartClose) minicartClose.addEventListener('click', (e) => { e.stopPropagation(); floatingMinicart.classList.remove('active'); });
    }
    
    if (viewFullCart) viewFullCart.addEventListener('click', () => { document.querySelector('.cart')?.scrollIntoView({ behavior: 'smooth' }); floatingMinicart?.classList.remove('active'); });
    if (miniCheckout) miniCheckout.addEventListener('click', () => { floatingMinicart?.classList.remove('active'); sendOrderToWhatsApp(); });
    
    // ===== ДАТА И ВРЕМЯ =====
    function populateTimeOptions() {
        const select = document.getElementById('bookingTime');
        if (!select) return;
        select.innerHTML = '<option value="">-- выберите --</option>';
        for (let hour = CONFIG.WORKING_HOURS.start; hour <= CONFIG.WORKING_HOURS.end; hour++) {
            for (let minute of [0, 30]) {
                if (hour === CONFIG.WORKING_HOURS.end && minute === 30) continue;
                const timeValue = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                const option = document.createElement('option');
                option.value = timeValue;
                option.textContent = timeValue;
                select.appendChild(option);
            }
        }
    }
    
    function setMinDate() {
        const dateInput = document.getElementById('bookingDate');
        if (!dateInput) return;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.min = tomorrow.toISOString().split('T')[0];
        dateInput.value = dateInput.min;
    }
    
    populateTimeOptions();
    setMinDate();
    
    // ===== АНИМАЦИИ ПРИ СКРОЛЛЕ =====
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.block-title, .section-title, .category-header, .cart, .contact-section, .certificates-grid, .features-grid, .reviews-grid, .faq-grid').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
    
    // ===== FAQ =====
    document.querySelectorAll('.faq-item').forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', () => {
                document.querySelectorAll('.faq-item').forEach(other => {
                    if (other !== item && other.classList.contains('active')) other.classList.remove('active');
                });
                item.classList.toggle('active');
            });
        }
    });
    
    // ===== ИНИЦИАЛИЗАЦИЯ =====
    loadCartFromLocalStorage();

    // ===== PRELOADER - РОВНО 3 СЕКУНДЫ С ПЛАВНОЙ АНИМАЦИЕЙ И БЛЕСКОМ =====
    (function initPreloader() {
        const preloader = document.getElementById('preloader');
        const fill = document.getElementById('preloaderFill');
        if (!preloader || !fill) return;

        let startTime = performance.now();
        const DURATION = 3000; // 3 секунды
        
        function updateProgress(now) {
            const elapsed = now - startTime;
            let progress = Math.min((elapsed / DURATION) * 100, 99);
            
            // Плавная кривая easeOutCubic для красивого замедления
            const easeOutCubic = 1 - Math.pow(1 - (progress / 100), 3);
            const easedProgress = easeOutCubic * 100;
            
            fill.style.width = easedProgress + '%';
            
            if (progress < 99) {
                requestAnimationFrame(updateProgress);
            }
        }
        
        function finishPreloader() {
            fill.style.width = '100%';
            setTimeout(() => {
                preloader.classList.add('hidden');
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 600);
            }, 200);
        }
        
        // Запускаем плавную анимацию
        startTime = performance.now();
        requestAnimationFrame(updateProgress);
        
        // Ждём полной загрузки страницы и доводим до 3 секунд
        window.addEventListener('load', () => {
            const elapsed = performance.now() - startTime;
            const remaining = Math.max(0, DURATION - elapsed);
            setTimeout(finishPreloader, remaining);
        });
        
        // Абсолютная страховка - 3.5 секунды (на случай ошибок)
        setTimeout(finishPreloader, 3500);
    })();

    // ===== THEME TOGGLE =====
    (function initTheme() {
        const btn = document.getElementById('themeToggle');
        const icon = document.getElementById('themeIcon');
        if (!btn) return;

        const saved = localStorage.getItem('wowtelo_theme');
        if (saved === 'light') {
            document.body.classList.add('light-theme');
            if (icon) { icon.classList.remove('fa-sun'); icon.classList.add('fa-moon'); }
        }

        btn.addEventListener('click', () => {
            const isLight = document.body.classList.toggle('light-theme');
            localStorage.setItem('wowtelo_theme', isLight ? 'light' : 'dark');
            if (icon) {
                icon.classList.toggle('fa-sun', !isLight);
                icon.classList.toggle('fa-moon', isLight);
            }
            document.body.style.transition = 'background 0.4s ease, color 0.4s ease';
        });
    })();

    // ===== АНИМАЦИЯ КОРЗИНЫ =====
    (function initCartAnimation() {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.add-to-cart');
            if (!btn) return;

            const minicartIconEl = document.querySelector('.minicart-icon');
            if (minicartIconEl) {
                const btnRect = btn.getBoundingClientRect();
                const cartRect = minicartIconEl.getBoundingClientRect();

                const particle = document.createElement('div');
                particle.className = 'cart-particle';
                particle.style.left = (btnRect.left + btnRect.width / 2 - 5) + 'px';
                particle.style.top  = (btnRect.top  + btnRect.height / 2 - 5) + 'px';

                const tx = (cartRect.left + cartRect.width / 2) - (btnRect.left + btnRect.width / 2);
                const ty = (cartRect.top  + cartRect.height / 2) - (btnRect.top  + btnRect.height / 2);
                particle.style.setProperty('--tx', tx + 'px');
                particle.style.setProperty('--ty', ty + 'px');

                document.body.appendChild(particle);
                particle.addEventListener('animationend', () => particle.remove());

                setTimeout(() => {
                    minicartIconEl.classList.remove('bounce');
                    void minicartIconEl.offsetWidth;
                    minicartIconEl.classList.add('bounce');
                }, 500);
            }

            btn.classList.add('added');
            const prev = btn.textContent;
            btn.textContent = '✓ Добавлено';
            setTimeout(() => {
                btn.classList.remove('added');
                btn.textContent = prev;
            }, 1200);
        }, true);
    })();

})();