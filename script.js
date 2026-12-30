
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // MENU MOBILE
  // ==========================================

  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("active");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Fermer le menu" : "Ouvrir le menu"
      );
    });

    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Ouvrir le menu");
      });
    });

    document.addEventListener("click", event => {
      if (
        !mainNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        mainNav.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ==========================================
  // ANNÉE AUTOMATIQUE
  // ==========================================

  document.querySelectorAll("[data-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
  });

  // ==========================================
  // PANIER THE DISPENSER
  // ==========================================

  const CART_KEY = "theDispenserCart";

  const products = {
    ocb: {
      name: "Coffret OCB Marron",
      price: 10
    }
  };

  function readCart() {
    try {
      const cart = JSON.parse(localStorage.getItem(CART_KEY));
      return cart && typeof cart === "object" ? cart : {};
    } catch {
      return {};
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart();
  }

  function renderCart() {
    const cartCount = document.getElementById("cart-count");
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");

    if (!cartCount || !cartItems || !cartTotal) return;

    const cart = readCart();

    let count = 0;
    let total = 0;

    cartItems.innerHTML = "";

    Object.entries(cart).forEach(([id, quantity]) => {
      const product = products[id];

      if (!product || !Number.isInteger(quantity) || quantity <= 0) {
        return;
      }

      count += quantity;
      total += product.price * quantity;

      const line = document.createElement("div");
      line.className = "cart-line";

      const details = document.createElement("div");

      const name = document.createElement("strong");
      name.textContent = product.name;

      const price = document.createElement("small");
      price.textContent =
        product.price.toFixed(2).replace(".", ",") +
        " € × " + quantity;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Retirer";
      remove.dataset.remove = id;

      details.append(name, price, remove);

      const controls = document.createElement("div");

      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.dataset.minus = id;
      minus.setAttribute("aria-label", "Retirer une unité");

      const quantityText = document.createElement("strong");
      quantityText.textContent = quantity;

      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.dataset.plus = id;
      plus.setAttribute("aria-label", "Ajouter une unité");

      controls.append(minus, quantityText, plus);
      line.append(details, controls);
      cartItems.appendChild(line);
    });

    if (count === 0) {
      cartItems.innerHTML =
        '<p class="cart-empty">Votre panier est vide.</p>';
    }

    cartCount.textContent = count;

    cartTotal.textContent =
      total.toFixed(2).replace(".", ",") + " €";

    const cartButton = document.getElementById("cart-open");

    if (cartButton) {
      cartButton.setAttribute(
        "aria-label",
        "Ouvrir le panier, " + count + " article(s)"
      );
    }
  }

  function openCart() {
    document.getElementById("cart-panel")?.classList.add("open");
    document.getElementById("cart-overlay")?.classList.add("open");
  }

  function closeCart() {
    document.getElementById("cart-panel")?.classList.remove("open");
    document.getElementById("cart-overlay")?.classList.remove("open");
  }

  document.addEventListener("click", event => {
    const add = event.target.closest("[data-add]");
    const plus = event.target.closest("[data-plus]");
    const minus = event.target.closest("[data-minus]");
    const remove = event.target.closest("[data-remove]");

    const cart = readCart();

    if (add) {
      const id = add.dataset.add;

      if (!products[id]) return;

      cart[id] = (cart[id] || 0) + 1;
      saveCart(cart);
      openCart();
    }

    if (plus) {
      const id = plus.dataset.plus;

      if (!products[id]) return;

      cart[id] = (cart[id] || 0) + 1;
      saveCart(cart);
    }

    if (minus) {
      const id = minus.dataset.minus;

      if (!products[id]) return;

      cart[id] = (cart[id] || 0) - 1;

      if (cart[id] <= 0) {
        delete cart[id];
      }

      saveCart(cart);
    }

    if (remove) {
      delete cart[remove.dataset.remove];
      saveCart(cart);
    }
  });

  document.getElementById("cart-open")
    ?.addEventListener("click", openCart);

  document.getElementById("cart-close")
    ?.addEventListener("click", closeCart);

  document.getElementById("cart-overlay")
    ?.addEventListener("click", closeCart);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeCart();
    }
  });

  renderCart();

});
