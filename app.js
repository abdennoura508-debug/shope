const PRODUCTS_KEY = "hajivat_products";
const OFFERS_KEY = "hajivat_offers";
const ORDERS_KEY = "hajivat_orders";
const CART_KEY = "hajivat_cart";

const defaultProducts = [
  {
    id: "p1",
    name: "قميص كلاسيكي",
    category: "ملابس",
    price: 2500,
    quantity: 12,
    sizes: "S, M, L, XL",
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=80",
    description: "قميص رجالي أنيق مصنوع من قماش مريح ومناسب للاستخدام اليومي والمناسبات."
  },
  {
    id: "p2",
    name: "بدلة رجالية",
    category: "بدلات",
    price: 14500,
    quantity: 6,
    sizes: "48, 50, 52, 54",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
    description: "بدلة رجالية بتصميم كلاسيكي أنيق وخياطة مرتبة."
  },
  {
    id: "p3",
    name: "حذاء جلدي",
    category: "أحذية",
    price: 6800,
    quantity: 15,
    sizes: "39, 40, 41, 42, 43, 44",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
    description: "حذاء جلدي مريح بتصميم عملي يناسب الزي الرسمي واليومي."
  },
  {
    id: "p4",
    name: "بنطال كتان",
    category: "ملابس",
    price: 3900,
    quantity: 10,
    sizes: "38, 40, 42, 44, 46",
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80",
    description: "بنطال خفيف ومريح بتصميم عصري مناسب للصيف."
  },
  {
    id: "p5",
    name: "جاكيت رجالي",
    category: "ملابس",
    price: 7200,
    quantity: 8,
    sizes: "M, L, XL, XXL",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
    description: "جاكيت رجالي بتصميم عصري مثالي للأوقات الباردة."
  },
  {
    id: "p6",
    name: "حزام جلدي",
    category: "إكسسوارات",
    price: 1800,
    quantity: 20,
    sizes: "105 سم, 115 سم, 125 سم",
    image: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80",
    description: "حزام جلدي كلاسيكي بتصميم متين ومظهر أنيق."
  }
];

function getProducts() {
  const stored = localStorage.getItem(PRODUCTS_KEY);

  if (!stored) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(defaultProducts));
    return defaultProducts;
  }

  return JSON.parse(stored);
}

function getOffers() {
  return JSON.parse(localStorage.getItem(OFFERS_KEY)) || [];
}

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function formatPrice(price) {
  return new Intl.NumberFormat("ar-DZ").format(Number(price)) + " دج";
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("#cartCount").forEach(element => {
    element.textContent = count;
  });
}

function getProductCard(product) {
  return `
    <article class="product-card">
      <a href="product.html?id=${encodeURIComponent(product.id)}">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
        <div class="product-info">
          <h3>${escapeHtml(product.name)}</h3>
          <p>${formatPrice(product.price)}</p>
        </div>
      </a>
    </article>
  `;
}

function renderFeaturedProducts() {
  const container = document.getElementById("featuredProducts");
  if (!container) return;

  const products = getProducts().slice(0, 3);
  container.innerHTML = products.length
    ? products.map(getProductCard).join("")
    : '<p class="empty-state">لا توجد منتجات حاليًا.</p>';
}

function renderProducts(category = "الكل") {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  let products = getProducts();

  if (category !== "الكل") {
    products = products.filter(product => product.category === category);
  }

  grid.innerHTML = products.length
    ? products.map(getProductCard).join("")
    : '<p class="empty-state">لا توجد منتجات في هذه الفئة.</p>';
}

function renderProductDetails() {
  const container = document.getElementById("productDetails");
  if (!container) return;

  const id = new URLSearchParams(window.location.search).get("id");
  const product = getProducts().find(item => item.id === id);

  if (!product) {
    container.innerHTML = '<p class="empty-state">المنتج غير موجود.</p>';
    return;
  }

  const sizes = String(product.sizes || "")
    .split(",")
    .map(size => size.trim())
    .filter(Boolean);

  container.innerHTML = `
    <div class="product-details">
      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">

      <div>
        <p class="eyebrow">${escapeHtml(product.category)}</p>
        <h1>${escapeHtml(product.name)}</h1>
        <p class="detail-price">${formatPrice(product.price)}</p>
        <p class="detail-description">${escapeHtml(product.description)}</p>

        <h3>المقاسات المتوفرة</h3>
        <div class="size-list" id="sizeList">
          ${sizes.map((size, index) =>
            `<button type="button" class="${index === 0 ? "active" : ""}" data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>`
          ).join("")}
        </div>

        <div class="quantity-row">
          <label for="quantity">الكمية:</label>
          <input id="quantity" type="number" value="1" min="1" max="${Number(product.quantity)}">
        </div>

        <button class="button" id="addToCartButton">إضافة إلى السلة</button>
      </div>
    </div>
  `;

  document.querySelectorAll("#sizeList button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#sizeList button").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
    });
  });

  document.getElementById("addToCartButton").addEventListener("click", () => {
    const quantity = Number(document.getElementById("quantity").value);
    const selectedSize = document.querySelector("#sizeList button.active")?.dataset.size || "";

    if (!quantity || quantity < 1) {
      alert("يرجى إدخال كمية صحيحة.");
      return;
    }

    const cart = getCart();
    const existing = cart.find(item =>
      item.productId === product.id && item.size === selectedSize
    );

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: selectedSize,
        quantity
      });
    }

    saveCart(cart);
    alert("تمت إضافة المنتج إلى السلة.");
  });
}

function renderCart() {
  const container = document.getElementById("cartItems");
  if (!container) return;

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = '<p class="empty-state">السلة فارغة حاليًا.</p>';
    document.getElementById("cartTotal").textContent = "0 دج";
    return;
  }

  container.innerHTML = cart.map((item, index) => `
    <article class="cart-item">
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
      <div>
        <h3>${escapeHtml(item.name)}</h3>
        <p>المقاس: ${escapeHtml(item.size)}</p>
        <p>الكمية: ${item.quantity}</p>
        <p>${formatPrice(item.price * item.quantity)}</p>
      </div>
      <button class="remove-button" type="button" data-index="${index}">حذف</button>
    </article>
  `).join("");

  document.querySelectorAll(".remove-button").forEach(button => {
    button.addEventListener("click", () => {
      const cart = getCart();
      cart.splice(Number(button.dataset.index), 1);
      saveCart(cart);
      renderCart();
    });
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cartTotal").textContent = formatPrice(total);
}

function renderOffers() {
  const container = document.getElementById("offersGrid");
  if (!container) return;

  const today = new Date().toISOString().slice(0, 10);
  const offers = getOffers().filter(offer =>
    offer.start <= today && offer.end >= today
  );

  container.innerHTML = offers.length
    ? offers.map(offer => `
      <article class="offer-card">
        <p class="eyebrow">عرض نشط</p>
        <h2>${escapeHtml(offer.name)}</h2>
        <strong>${offer.type === "percent" ? `${offer.value}%` : formatPrice(offer.value)}</strong>
        <p>من ${offer.start} إلى ${offer.end}</p>
      </article>
    `).join("")
    : '<p class="empty-state">لا توجد عروض نشطة حاليًا.</p>';
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderProducts(button.dataset.category);
  });
});

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });
}

const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
  checkoutForm.addEventListener("submit", event => {
    event.preventEvent?.();
  });
}

updateCartCount();
renderFeaturedProducts();
renderProducts();
renderProductDetails();
renderCart();
renderOffers();

const actualCheckoutForm = document.getElementById("checkoutForm");

if (actualCheckoutForm) {
  actualCheckoutForm.addEventListener("submit", event => {
    event.preventDefault();

    const cart = getCart();

    if (!cart.length) {
      alert("السلة فارغة.");
      return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = {
      id: Date.now().toString().slice(-7),
      customerName: document.getElementById("customerName").value.trim(),
      phone: document.getElementById("customerPhone").value.trim(),
      wilaya: document.getElementById("customerWilaya").value.trim(),
      address: document.getElementById("customerAddress").value.trim(),
      note: document.getElementById("orderNote").value.trim(),
      items: cart,
      total,
      status: "جديد",
      createdAt: new Date().toLocaleString("ar-DZ")
    };

    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    orders.unshift(order);

    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    localStorage.removeItem(CART_KEY);

    alert("تم تأكيد طلبك بنجاح. رقم الطلب: #" + order.id);
    actualCheckoutForm.reset();
    renderCart();
    updateCartCount();
  });
}

const contactForm = document.getElementById("contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    alert("تم إرسال رسالتك بنجاح.");
    contactForm.reset();
  });
}