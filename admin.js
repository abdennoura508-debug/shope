const SESSION_KEY = "hajivat_admin_session";
const PRODUCTS_KEY = "hajivat_products";
const OFFERS_KEY = "hajivat_offers";
const ORDERS_KEY = "hajivat_orders";
const SETTINGS_KEY = "hajivat_settings";

const adminCredentials = {
  username: "abdennour",
  password: "20072007"
};

function formatPrice(value) {
  return new Intl.NumberFormat("ar-DZ").format(Number(value)) + " دج";
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}

function isLoggedIn() {
  return localStorage.getItem(SESSION_KEY) === "active";
}

const loginForm = document.getElementById("adminLoginForm");

if (loginForm) {
  loginForm.addEventListener("submit", event => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (
      username === adminCredentials.username &&
      password === adminCredentials.password
    ) {
      localStorage.setItem(SESSION_KEY, "active");
      window.location.href = "admin.html";
    } else {
      alert("اسم المستخدم أو كلمة المرور غير صحيحة.");
    }
  });
}

if (window.location.pathname.endsWith("admin.html")) {
  if (!isLoggedIn()) {
    window.location.href = "admin-login.html";
  }
}

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "admin-login.html";
  });
}

document.querySelectorAll(".admin-menu").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".admin-menu").forEach(item => item.classList.remove("active"));
    document.querySelectorAll(".admin-section").forEach(section => section.classList.remove("active-section"));

    button.classList.add("active");
    document.getElementById(button.dataset.section).classList.add("active-section");
  });
});

function getProducts() {
  return JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
}

function saveProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  renderProducts();
  updateDashboard();
}

function getOffers() {
  return JSON.parse(localStorage.getItem(OFFERS_KEY)) || [];
}

function saveOffers(offers) {
  localStorage.setItem(OFFERS_KEY, JSON.stringify(offers));
  renderOffers();
  updateDashboard();
}

function getOrders() {
  return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
}

function updateDashboard() {
  const productCount = document.getElementById("productCount");
  const orderCount = document.getElementById("orderCount");
  const offerCount = document.getElementById("offerCount");

  if (!productCount) return;

  const today = new Date().toISOString().slice(0, 10);

  productCount.textContent = getProducts().length;
  orderCount.textContent = getOrders().length;
  offerCount.textContent = getOffers().filter(offer =>
    offer.start <= today && offer.end >= today
  ).length;
}

const addProductButton = document.getElementById("addProductButton");
const productForm = document.getElementById("productForm");
const cancelProductButton = document.getElementById("cancelProductButton");

if (addProductButton) {
  addProductButton.addEventListener("click", () => {
    productForm.classList.remove("hidden");
    document.getElementById("productId").value = "";
    document.getElementById("productName").value = "";
    document.getElementById("productCategory").value = "ملابس";
    document.getElementById("productPrice").value = "";
    document.getElementById("productQuantity").value = "";
    document.getElementById("productSizes").value = "";
    document.getElementById("productImage").value = "";
    document.getElementById("productDescription").value = "";
  });
}

if (cancelProductButton) {
  cancelProductButton.addEventListener("click", () => {
    productForm.classList.add("hidden");
  });
}

if (productForm) {
  productForm.addEventListener("submit", event => {
    event.preventDefault();

    const id = document.getElementById("productId").value;
    const product = {
      id: id || crypto.randomUUID(),
      name: document.getElementById("productName").value.trim(),
      category: document.getElementById("productCategory").value,
      price: Number(document.getElementById("productPrice").value),
      quantity: Number(document.getElementById("productQuantity").value),
      sizes: document.getElementById("productSizes").value.trim(),
      image: document.getElementById("productImage").value.trim(),
      description: document.getElementById("productDescription").value.trim()
    };

    if (!product.name || product.price <= 0) {
      alert("يرجى إدخال اسم وسعر صحيحين.");
      return;
    }

    let products = getProducts();

    if (id) {
      products = products.map(item => item.id === id ? product : item);
    } else {
      products.push(product);
    }

    saveProducts(products);
    productForm.classList.add("hidden");
  });
}

function renderProducts() {
  const table = document.getElementById("productTable");
  if (!table) return;

  table.innerHTML = "";

  getProducts().forEach(product => {
    table.innerHTML += `
      <tr>
        <td>${escapeHtml(product.name)}</td>
        <td>${escapeHtml(product.category)}</td>
        <td>${formatPrice(product.price)}</td>
        <td>${Number(product.quantity)}</td>
        <td>${escapeHtml(product.sizes || "-")}</td>
        <td>
          <button class="table-button edit" type="button" data-id="${product.id}">تعديل</button>
          <button class="table-button delete" type="button" data-id="${product.id}">حذف</button>
        </td>
      </tr>
    `;
  });

  table.querySelectorAll(".edit").forEach(button => {
    button.addEventListener("click", () => {
      const product = getProducts().find(item => item.id === button.dataset.id);
      if (!product) return;

      productForm.classList.remove("hidden");
      document.getElementById("productId").value = product.id;
      document.getElementById("productName").value = product.name;
      document.getElementById("productCategory").value = product.category;
      document.getElementById("productPrice").value = product.price;
      document.getElementById("productQuantity").value = product.quantity;
      document.getElementById("productSizes").value = product.sizes;
      document.getElementById("productImage").value = product.image;
      document.getElementById("productDescription").value = product.description;
    });
  });

  table.querySelectorAll(".delete").forEach(button => {
    button.addEventListener("click", () => {
      if (!confirm("هل تريد حذف هذا المنتج؟")) return;

      const products = getProducts().filter(item => item.id !== button.dataset.id);
      saveProducts(products);
    });
  });
}

const addOfferButton = document.getElementById("addOfferButton");
const offerForm = document.getElementById("offerForm");
const cancelOfferButton = document.getElementById("cancelOfferButton");

if (addOfferButton) {
  addOfferButton.addEventListener("click", () => {
    offerForm.classList.remove("hidden");
    document.getElementById("offerId").value = "";
    document.getElementById("offerName").value = "";
    document.getElementById("offerType").value = "percent";
    document.getElementById("offerValue").value = "";
    document.getElementById("offerStart").value = "";
    document.getElementById("offerEnd").value = "";
  });
}

if (cancelOfferButton) {
  cancelOfferButton.addEventListener("click", () => {
    offerForm.classList.add("hidden");
  });
}

if (offerForm) {
  offerForm.addEventListener("submit", event => {
    event.preventDefault();

    const id = document.getElementById("offerId").value;
    const offer = {
      id: id || crypto.randomUUID(),
      name: document.getElementById("offerName").value.trim(),
      type: document.getElementById("offerType").value,
      value: Number(document.getElementById("offerValue").value),
      start: document.getElementById("offerStart").value,
      end: document.getElementById("offerEnd").value
    };

    if (
      !offer.name ||
      !offer.value ||
      !offer.start ||
      !offer.end ||
      offer.end < offer.start
    ) {
      alert("يرجى إدخال بيانات العرض بشكل صحيح.");
      return;
    }

    let offers = getOffers();

    if (id) {
      offers = offers.map(item => item.id === id ? offer : item);
    } else {
      offers.push(offer);
    }

    saveOffers(offers);
    offerForm.classList.add("hidden");
  });
}

function renderOffers() {
  const table = document.getElementById("offerTable");
  if (!table) return;

  const today = new Date().toISOString().slice(0, 10);
  table.innerHTML = "";

  getOffers().forEach(offer => {
    const active = offer.start <= today && offer.end >= today;

    table.innerHTML += `
      <tr>
        <td>${escapeHtml(offer.name)}</td>
        <td>${offer.type === "percent" ? `${offer.value}%` : formatPrice(offer.value)}</td>
        <td>${offer.start} إلى ${offer.end}</td>
        <td>${active ? '<span class="status-active">نشط</span>' : "غير نشط"}</td>
        <td>
          <button class="table-button edit" type="button" data-offer-id="${offer.id}">تعديل</button>
          <button class="table-button delete" type="button" data-offer-id="${offer.id}">حذف</button>
        </td>
      </tr>
    `;
  });

  table.querySelectorAll('[data-offer-id].edit').forEach(button => {
    button.addEventListener("click", () => {
      const offer = getOffers().find(item => item.id === button.dataset.offerId);
      if (!offer) return;

      offerForm.classList.remove("hidden");
      document.getElementById("offerId").value = offer.id;
      document.getElementById("offerName").value = offer.name;
      document.getElementById("offerType").value = offer.type;
      document.getElementById("offerValue").value = offer.value;
      document.getElementById("offerStart").value = offer.start;
      document.getElementById("offerEnd").value = offer.end;
    });
  });

  table.querySelectorAll('[data-offer-id].delete').forEach(button => {
    button.addEventListener("click", () => {
      if (!confirm("هل تريد حذف هذا العرض؟")) return;

      const offers = getOffers().filter(item => item.id !== button.dataset.offerId);
      saveOffers(offers);
    });
  });
}

function renderOrders(status = "الكل") {
  const table = document.getElementById("orderTable");
  if (!table) return;

  let orders = getOrders();

  if (status !== "الكل") {
    orders = orders.filter(order => order.status === status);
  }

  table.innerHTML = "";

  orders.forEach(order => {
    table.innerHTML += `
      <tr>
        <td>#${escapeHtml(order.id)}</td>
        <td>${escapeHtml(order.customerName)}</td>
        <td>${escapeHtml(order.phone)}</td>
        <td>${escapeHtml(order.createdAt)}</td>
        <td>${formatPrice(order.total)}</td>
        <td>
          <select class="status-select" data-id="${order.id}">
            ${["جديد", "قيد التحضير", "جاهز", "تم التسليم", "ملغى"].map(value =>
              `<option ${order.status === value ? "selected" : ""}>${value}</option>`
            ).join("")}
          </select>
        </td>
      </tr>
    `;
  });

  table.querySelectorAll(".status-select").forEach(select => {
    select.addEventListener("change", () => {
      const orders = getOrders();
      const order = orders.find(item => item.id === select.dataset.id);

      if (order) {
        order.status = select.value;
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      }
    });
  });
}

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-button").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderOrders(button.dataset.status);
  });
});

const settingsForm = document.getElementById("settingsForm");

if (settingsForm) {
  const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY));

  if (savedSettings) {
    document.getElementById("storeName").value = savedSettings.name;
    document.getElementById("storeAddress").value = savedSettings.address;
    document.getElementById("storePhone").value = savedSettings.phone;
    document.getElementById("storeEmail").value = savedSettings.email;
  }

  settingsForm.addEventListener("submit", event => {
    event.preventEvent?.();
  });
}

if (settingsForm) {
  settingsForm.addEventListener("submit", event => {
    event.preventDefault();

    const settings = {
      name: document.getElementById("storeName").value.trim(),
      address: document.getElementById("storeAddress").value.trim(),
      phone: document.getElementById("storePhone").value.trim(),
      email: document.getElementById("storeEmail").value.trim()
    };

    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    alert("تم حفظ معلومات المحل.");
  });
}

renderProducts();
renderOffers();
renderOrders();
updateDashboard();