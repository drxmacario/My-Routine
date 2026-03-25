// ============================================
// CART SYSTEM
// ============================================

let cart = [];

// Funções do Carrinho
function updateCartStorage() {
    localStorage.setItem('routineCart', JSON.stringify(cart));
    updateCartCounter();
    renderCart();
}

function updateCartCounter() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.innerText = totalItems;
        
        // Efeito visual ao adicionar item
        cartCount.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartCount.style.transform = 'scale(1)';
        }, 200);
    }
}

function addToCart(cardElement) {
    // Extrair dados do produto
    const id = parseInt(cardElement.dataset.id);
    const name = cardElement.dataset.name;
    let price = parseFloat(cardElement.dataset.price);
    const image = cardElement.dataset.image;
    
    // Verificar se o preço tem $ e remover
    if (isNaN(price) && typeof cardElement.dataset.price === 'string') {
        price = parseFloat(cardElement.dataset.price.replace('$', ''));
    }
    
    const product = { id, name, price, image };
    const existing = cart.find(item => item.id === id);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartStorage();
    openCartNotification();
    
    // Feedback visual no botão
    const btn = cardElement.querySelector('.btn-comprar');
    if (btn) {
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Added!';
        btn.style.background = '#27ae60';
        btn.style.color = 'white';
        
        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.background = '';
            btn.style.color = '';
        }, 1500);
    }
}

function openCartNotification() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    
    if (sidebar && overlay) {
        sidebar.classList.add('open');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    
    if (sidebar && overlay) {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function removeCartItem(id) {
    const index = cart.findIndex(item => item.id === id);
    if (index !== -1) {
        if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
        } else {
            cart.splice(index, 1);
        }
    }
    updateCartStorage();
}

function renderCart() {
    const container = document.getElementById('cartItemsContainer');
    const totalSpan = document.getElementById('cartTotalPrice');
    
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-msg">
                <i class="fas fa-box-open"></i>
                <p>Your cart is empty</p>
                <small>Add some products to get started!</small>
            </div>
        `;
        if (totalSpan) totalSpan.innerText = "$0.00";
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        html += `
            <div class="cart-item">
                <div class="cart-item-img">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-quantity">Quantity: ${item.quantity}</div>
                </div>
                <button class="cart-item-remove" data-id="${item.id}">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
    if (totalSpan) totalSpan.innerText = `$${total.toFixed(2)}`;
    
    // Adicionar eventos aos botões de remover
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            removeCartItem(id);
        });
    });
}

function loadSavedCart() {
    const saved = localStorage.getItem('routineCart');
    if (saved) {
        try {
            cart = JSON.parse(saved);
            updateCartCounter();
            renderCart();
        } catch (e) {
            console.error('Error loading cart:', e);
            cart = [];
        }
    }
}

// ============================================
// PRODUCT BUTTONS
// ============================================

function initProductButtons() {
    const productCards = document.querySelectorAll('.produto-card');
    productCards.forEach(card => {
        const btn = card.querySelector('.btn-comprar');
        if (btn) {
            // Remover event listeners antigos para evitar duplicação
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart(card);
            });
        }
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

function initEventListeners() {
    // Cart open/close
    const cartIcon = document.getElementById('cartIcon');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const overlay = document.getElementById('cartOverlay');
    
    if (cartIcon) {
        cartIcon.addEventListener('click', openCartNotification);
    }
    
    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', closeCart);
    }
    
    if (overlay) {
        overlay.addEventListener('click', closeCart);
    }
    
    // Mobile menu
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('show');
            
            // Atualizar estilo inline para responsividade
            if (navLinks.classList.contains('show')) {
                navLinks.style.display = 'flex';
            } else {
                if (window.innerWidth <= 768) {
                    navLinks.style.display = 'none';
                } else {
                    navLinks.style.display = 'flex';
                }
            }
        });
    }
    
    // Checkout button
    const checkoutBtn = document.getElementById('finalizarBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert("🛒 Your cart is empty! Add some products first.");
                return;
            }
            
            const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
            const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
            
            const confirmMessage = `✨ Order Summary ✨\n\nItems: ${itemCount}\nTotal: $${total.toFixed(2)}\n\nThanks for choosing My Routine!`;
            alert(confirmMessage);
            
            // Limpar carrinho após checkout
            cart = [];
            updateCartStorage();
            closeCart();
        });
    }
    
    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('contactName')?.value.trim();
            const email = document.getElementById('contactEmail')?.value.trim();
            const message = document.getElementById('contactMsg')?.value.trim();
            
            if (name && email && message) {
                alert(`✨ Thanks ${name}! We'll help you build a better routine. We'll respond to ${email} within 24 hours.`);
                contactForm.reset();
            } else {
                alert("⚠️ Please fill in all fields before sending.");
            }
        });
    }
    
    // Smooth scroll para links de navegação
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Fechar menu mobile se estiver aberto
                if (navLinks && navLinks.classList.contains('show')) {
                    navLinks.classList.remove('show');
                    if (window.innerWidth <= 768) {
                        navLinks.style.display = 'none';
                    }
                }
            }
        });
    });
}

function adjustMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;
    
    if (window.innerWidth > 768) {
        navLinks.style.display = 'flex';
        navLinks.classList.remove('show');
    } else {
        if (!navLinks.classList.contains('show')) {
            navLinks.style.display = 'none';
        }
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Carregar produtos e configurações
    initProductButtons();
    loadSavedCart();
    initEventListeners();
    adjustMobileMenu();
    
    // Garantir que os preços estão no formato correto
    document.querySelectorAll('.produto-card').forEach(card => {
        const priceElement = card.querySelector('.preco');
        if (priceElement && !card.dataset.price) {
            let price = priceElement.innerText.replace('$', '');
            card.dataset.price = parseFloat(price);
        }
    });
});

// Ajustar menu ao redimensionar
window.addEventListener('resize', adjustMobileMenu);

// Prevenir fechamento acidental do carrinho ao clicar dentro
document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('cartSidebar');
    const cartIcon = document.getElementById('cartIcon');
    
    if (sidebar && sidebar.classList.contains('open')) {
        if (!sidebar.contains(e.target) && !cartIcon?.contains(e.target)) {
            // Não fechar automaticamente para melhor UX
        }
    }
});