const products = [
    { id: 1, title: "Guide Ultime JavaScript ES6+", price: 19.99, category: "E-book", image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=500&q=80", desc: "Maîtrisez les concepts modernes de JavaScript avec des cas pratiques." },
    { id: 2, title: "Formation Complète Node.js & API", price: 49.99, category: "Formation Vidéo", image: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?auto=format&fit=crop&w=500&q=80", desc: "Créez des serveurs robustes et des API sécurisées de zéro à expert." },
    { id: 3, title: "Pack 50 UI/UX Templates Figma", price: 29.99, category: "Ressource", image: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=500&q=80", desc: "Gagnez du temps sur vos designs de sites web et applications mobiles." },
    { id: 4, title: "Sécurité Web & Bonnes Pratiques", price: 24.99, category: "E-book", image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=500&q=80", desc: "Protégez vos applications contre les failles courantes et sécurisez vos données." }
];

let cart = [];

function displayProducts(items) {
    const grid = document.getElementById('productGrid');
    document.getElementById('productCount').innerText = `Affichage de ${items.length} article(s)`;
    
    if (items.length === 0) {
        grid.innerHTML = `<p class="col-span-full text-center text-gray-500 py-12">Aucun produit trouvé.</p>`;
        return;
    }

    grid.innerHTML = items.map(product => `
        <div class="bg-white rounded-lg shadow-sm hover:shadow-md transition overflow-hidden border border-gray-100 flex flex-col justify-between">
            <div>
                <img src="${product.image}" alt="${product.title}" class="w-full h-48 object-cover">
                <div class="p-4">
                    <span class="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-1 rounded">${product.category}</span>
                    <h3 class="font-bold text-lg mt-2 text-gray-900">${product.title}</h3>
                    <p class="text-gray-600 text-sm mt-1 line-clamp-2">${product.desc}</p>
                </div>
            </div>
            <div class="p-4 pt-0 flex items-center justify-between mt-4">
                <span class="text-xl font-extrabold text-gray-900">${product.price.toFixed(2)} €</span>
                <button onclick="addToCart(${product.id})" class="bg-gray-900 hover:bg-amber-500 hover:text-gray-900 text-white px-4 py-2 rounded-md text-sm font-semibold transition">
                    <i class="fa-solid fa-cart-plus mr-1"></i> Ajouter
                </button>
            </div>
        </div>
    `).join('');
}

function filterProducts() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filtered = products.filter(p => p.title.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query));
    displayProducts(filtered);
}

document.getElementById('searchInput').addEventListener('keyup', filterProducts);

function toggleCart() {
    document.getElementById('cartDrawer').classList.toggle('translate-x-full');
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    toggleCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateCartUI() {
    const countEl = document.getElementById('cartCount');
    const itemsEl = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    countEl.innerText = totalCount;
    totalEl.innerText = totalPrice.toFixed(2) + ' €';

    if (cart.length === 0) {
        itemsEl.innerHTML = `<p class="text-gray-500 text-center py-8">Votre panier est vide.</p>`;
        document.getElementById('paypal-button-container').innerHTML = '';
        return;
    }

    itemsEl.innerHTML = cart.map(item => `
        <div class="py-4 flex items-center justify-between">
            <div class="flex items-center space-x-3">
                <img src="${item.image}" class="w-12 h-12 object-cover rounded">
                <div>
                    <h4 class="font-semibold text-sm">${item.title}</h4>
                    <p class="text-xs text-gray-500">${item.price.toFixed(2)} € x ${item.quantity}</p>
                </div>
            </div>
            <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 text-sm">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join('');

    renderPayPalButton(totalPrice);
}

function renderPayPalButton(totalAmount) {
    const container = document.getElementById('paypal-button-container');
    container.innerHTML = '';

    paypal.Buttons({
        createOrder: function(data, actions) {
            return actions.order.create({
                purchase_units: [{
                    amount: {
                        value: totalAmount.toFixed(2)
                    }
                }]
            });
        },
        onApprove: function(data, actions) {
            return actions.order.capture().then(function(details) {
                alert('Paiement réussi ! Merci ' + details.payer.name.given_name + '. Votre lien de téléchargement va vous être envoyé.');
                cart = [];
                updateCartUI();
                toggleCart();
            });
        },
        onError: function(err) {
            console.error('Erreur de paiement PayPal :', err);
            alert("Une erreur est survenue lors du paiement.");
        }
    }).render('#paypal-button-container');
}

// Initialisation au chargement
displayProducts(products);