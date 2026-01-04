const qs = (s) => document.querySelector(s);
const qsa = (s) => document.querySelectorAll(s);

const overlay = qs("#overlay");
const modalContent = qs("#modal-content");
const cartCount = qs("#cart-items");
const searchIcon = qs("#search-icon");
const searchInput = qs("#search-input");
const closeSearch = qs("#close-search");

let cart = [];
let allProducts = [];

searchIcon.onclick = () => {
  searchIcon.classList.add("hide");
  searchInput.classList.remove("hide");
  closeSearch.classList.remove("hide");
  searchInput.focus();
};

closeSearch.onclick = () => {
  searchIcon.classList.remove("hide");
  searchInput.classList.add("hide");
  closeSearch.classList.add("hide");
  searchInput.value = "";
  searchProducts("");
};

qs("#cart-button").onclick = openCart;

overlay.onclick = (e) => e.target === overlay && closeModal();

qsa(".items").forEach((tab) => {
  tab.onclick = () => {
    qsa(".items").forEach((t) => t.classList.remove("active"));
    qsa(".section").forEach((s) => s.classList.add("hide"));
    tab.classList.add("active");
    qs(`#${tab.dataset.tab}`).classList.remove("hide");
  };
});

searchInput.onkeyup = (e) => searchProducts(e.target.value);

fetch("./data.json")
  .then((r) => r.json())
  .then((d) => init(d.data.categories));

function init(categories) {
  categories.forEach((c) => c.products.forEach((p) => allProducts.push(p)));
  renderBest(categories);
  renderSections(categories);
}

function renderBest(categories) {
  const box = qs("#best-products");
  const categoryImages = {
    "mobiles-tablets": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1200",
    "fashion": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200",
    "electronics": "https://images.unsplash.com/photo-1587827140708-dfaf72ae4b04?w=1200",
    "tv-appliance": "https://images.unsplash.com/photo-1625246333195-78d9c38ad576?w=1200",
    "beauty-products": "https://images.unsplash.com/photo-1596462502278-42d656126844?w=1200",
    "home-furnitures": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200"
  };
  
  categories.forEach((c) => {
    const best = c.products.filter((p) => p.rating > 4.2);
    if (!best.length) return;
    const img = categoryImages[c.id] || "";
    const banner = img ? `<img src="${img}" alt="${c.title}" class="category-banner">` : "";
    box.innerHTML += `${banner}<h2 class="title">Best deals on ${
      c.title
    }</h2><div class="category">${best.map(card).join("")}</div>`;
  });
}

function renderSections(categories) {
  const categoryImages = {
    "mobiles-tablets": "https://images.unsplash.com/photo-1511707267537-b85faf00021e?w=1200&h=300&fit=crop",
    "fashion": "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=1200&h=300&fit=crop",
    "electronics": "https://images.unsplash.com/photo-1662643795799-115d650a911f?w=1200&h=300&fit=crop",
    "tv-appliance": "https://images.unsplash.com/photo-1618153061915-98ded0f40b50?w=1200&h=300&fit=crop",
    "beauty-products": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1200&h=300&fit=crop",
    "home-furnitures": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&h=300&fit=crop"
  };
  
  categories.forEach((c) => {
    const sectionId = `${c.id}-section`;
    const sec = qs(`#${sectionId}`);
    if (!sec) {
      console.warn(`Section not found: ${sectionId}`);
      return;
    }
    const img = categoryImages[c.id] || "";
    console.log(`Rendering ${c.title} with image: ${img}`);
    const banner = img ? `<img src="${img}" alt="${c.title} Banner" class="category-banner" onerror="this.style.background='linear-gradient(135deg, #E31937 0%, #FFD700 100%)'">` : "";
    sec.innerHTML = `${banner}<h2 class="title">${
      c.title
    }</h2><div class="category">${c.products.map(card).join("")}</div>`;
  });
}

function card(p) {
  return `
  <div class="product-card" data-id="${p.id}">
    <img src="${p.image}" class="product-image">
    <h3 class="product-name">${p.name}</h3>
    <div class="star-rating">
      <p class="rating">★ ${p.rating}</p> 
      <p class="users_rating">(${p.users})</p>
    </div>
    <p class="price">₹${p.price.toLocaleString()}</p>
    <button class="add-to-cart-button">Add to cart</button>
  </div>`;
}

document.body.onclick = (e) => {
  const card = e.target.closest(".product-card");
  if (card && !e.target.matches("button")) showProduct(card.dataset.id);
  if (e.target.matches(".add-to-cart-button")) {
    e.stopPropagation();
    addToCart(card.dataset.id);
  }
};

function showProduct(id) {
  const p = allProducts.find((x) => x.id === id);
  modalContent.innerHTML = `
    <div class="product-modal">
      <span class="modal-close" onclick="closeModal()">×</span>
      <img src="${p.image}">
      <h2 class="product-name">${p.name}</h2>
      <p class="star-rating">
        <small class="rating">★ ${p.rating}</small>
        <small class="users_rating">(${p.users})</small>
      </p>
      <p class="price">₹${p.price.toLocaleString()}</p>
      <p class="description">${p.description}</p>
      <button class="add-to-cart-button" onclick="addToCart('${
        p.id
      }')">Add to cart</button>
    </div>`;
  overlay.classList.remove("hide");
}

function addToCart(id) {
  cart.push(allProducts.find((p) => p.id === id));
  cartCount.textContent = cart.length;
}

function openCart() {
  modalContent.innerHTML = cart.length
    ? cart
        .map(
          (i, idx) => `
          
          <div class="cart-item" onclick="showProduct('${
            i.id
          }')" style="cursor:pointer; border-bottom:1px solid #ccc; padding:8px 0;">
            <img src="${i.image}" width=100 height=100 /><br />
            <h3>${i.name}</h3>
            <p>Price: ₹${i.price.toLocaleString()}</p>
            <button onclick="removeItem(${idx})">Remove</button>
          </div>
    `
        )
        .join("")
    : "<p>Your cart is empty</p>";
  overlay.classList.remove("hide");
}

function removeItem(i) {
  cart.splice(i, 1);
  cartCount.textContent = cart.length;
}

function closeModal() {
  overlay.classList.add("hide");
}

function searchProducts(q) {
  q = q.toLowerCase().trim();
  const isSearching = q.length > 0;

  qs("#products-container").classList.toggle("hide", isSearching);

  qsa(".section").forEach((section) => {
    section.classList.remove("hide");
  });

  qsa("h2").forEach((h) => {
    h.classList.toggle("hide", isSearching);
  });

  qsa(".product-card").forEach((card) => {
    const name = card.querySelector(".product-name").textContent.toLowerCase();
    const match = name.includes(q);
    card.classList.toggle("hide", isSearching && !match);
  });
}