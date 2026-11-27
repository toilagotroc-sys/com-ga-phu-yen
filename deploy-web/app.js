const MENU_ITEMS = [
  {
    id: "com-ga-xe",
    name: "Cơm gà xé",
    category: "xe",
    categoryLabel: "Cơm gà xé",
    image: "images/com-ga-xe.jpg",
    noBannerCrop: true,
    description:
      "Gà ta luộc xé phay trộn hành tây, rau răm thơm nức, ăn cùng cơm nghệ nấu nước luộc gà và nước mắm tỏi ớt.",
    sizes: {
      nho: { label: "Nhỏ", price: 40000 },
      lon: { label: "Lớn", price: 55000 }
    }
  },
  {
    id: "com-ga-luoc-chat",
    name: "Cơm gà luộc chặt",
    category: "luoc",
    categoryLabel: "Cơm gà luộc",
    image: "images/com-ga-luoc-chat.jpg",
    noBannerCrop: false,
    description:
      "Thịt gà ta thả vườn chặt miếng vừa ăn, da vàng óng giòn sần sật, thịt dai ngọt tự nhiên kèm đồ chua và canh nóng.",
    sizes: {
      nho: { label: "Nhỏ", price: 40000 },
      lon: { label: "Lớn", price: 55000 }
    }
  },
  {
    id: "com-ga-dui-luoc",
    name: "Cơm gà đùi luộc",
    category: "luoc",
    categoryLabel: "Cơm gà luộc",
    image: "images/com-ga-dui-luoc.jpg",
    noBannerCrop: false,
    description:
      "Nguyên chiếc đùi gà ta luộc chín tới, giữ trọn độ ngọt mọng nước, ăn kèm hành tím ngâm chua và mắm ớt giã tay.",
    sizes: {
      nho: { label: "Nhỏ", price: 40000 },
      lon: { label: "Lớn", price: 55000 }
    }
  },
  {
    id: "com-ga-dui-chien",
    name: "Cơm gà đùi góc tư (Chiên)",
    category: "chien",
    categoryLabel: "Cơm gà chiên",
    image: "images/com-ga-dui-chien.jpg",
    noBannerCrop: false,
    description:
      "Đùi gà góc tư chiên vàng rụm bên ngoài, mềm ngọt bên trong, áo nhẹ tỏi phi thơm lừng, cực hợp với cơm vàng Xứ Nẫu.",
    sizes: {
      nho: { label: "Nhỏ", price: 40000 },
      lon: { label: "Lớn", price: 55000 }
    }
  }
];

const CART_STORAGE_KEY = "comga_phuyen_cart_v1";

const state = {
  filter: "all",
  selectedSize: {
    "com-ga-xe": "nho",
    "com-ga-luoc-chat": "nho",
    "com-ga-dui-luoc": "nho",
    "com-ga-dui-chien": "nho"
  },
  cart: loadCart()
};

const menuGrid = document.getElementById("menuGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const headerCartCount = document.getElementById("headerCartCount");
const floatingCartBar = document.getElementById("floatingCartBar");
const floatingCartCount = document.getElementById("floatingCartCount");
const floatingCartTotal = document.getElementById("floatingCartTotal");

const cartBackdrop = document.getElementById("cartBackdrop");
const cartDrawer = document.getElementById("cartDrawer");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItemsList = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const cartTotalEl = document.getElementById("cartTotal");
const orderNoteEl = document.getElementById("orderNote");
const orderMessagePreview = document.getElementById("orderMessagePreview");
const copyOrderBtn = document.getElementById("copyOrderBtn");
const zaloOrderBtn = document.getElementById("zaloOrderBtn");
const clearCartBtn = document.getElementById("clearCartBtn");
const toastEl = document.getElementById("toast");

const menuToggleBtn = document.getElementById("menuToggleBtn");
const mobileNav = document.getElementById("mobileNav");

let toastTimer = null;

function formatCurrency(amount) {
  return new Intl.NumberFormat("vi-VN").format(amount) + "đ";
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.reduce((acc, entry) => {
      if (!entry || typeof entry !== "object") return acc;
      const dish = MENU_ITEMS.find((m) => m.id === entry.id);
      const sizeInfo = dish && dish.sizes[entry.sizeKey];
      const qty = Number(entry.qty);
      if (!dish || !sizeInfo || !Number.isInteger(qty) || qty <= 0) {
        return acc;
      }

      acc.push({
        key: `${dish.id}__${entry.sizeKey}`,
        id: dish.id,
        sizeKey: entry.sizeKey,
        name: dish.name,
        sizeLabel: sizeInfo.label,
        price: sizeInfo.price,
        qty
      });
      return acc;
    }, []);
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    const minimalCart = state.cart.map(({ key, id, sizeKey, qty }) => ({
      key,
      id,
      sizeKey,
      qty
    }));
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(minimalCart));
  } catch {
    // Ignore storage quota / private mode issues
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

function renderMenu() {
  const filtered =
    state.filter === "all"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === state.filter);

  menuGrid.innerHTML = filtered
    .map((item) => {
      const currentSizeKey = state.selectedSize[item.id] || "nho";
      const currentSize = item.sizes[currentSizeKey];

      return `
        <article class="dish-card" data-id="${item.id}">
          <div class="dish-img-wrap ${item.noBannerCrop ? "no-banner-crop" : ""}">
            <img src="${item.image}" alt="${item.name}" loading="lazy" />
            <span class="dish-badge">${item.categoryLabel}</span>
          </div>
          <div class="dish-body">
            <h3 class="dish-title">${item.name}</h3>
            <p class="dish-desc">${item.description}</p>
            <div class="size-selector" role="group" aria-label="Chọn kích cỡ ${item.name}">
              <button
                type="button"
                class="size-option ${currentSizeKey === "nho" ? "active" : ""}"
                data-action="select-size"
                data-id="${item.id}"
                data-size="nho"
              >
                Nhỏ • ${formatCurrency(item.sizes.nho.price)}
              </button>
              <button
                type="button"
                class="size-option ${currentSizeKey === "lon" ? "active" : ""}"
                data-action="select-size"
                data-id="${item.id}"
                data-size="lon"
              >
                Lớn • ${formatCurrency(item.sizes.lon.price)}
              </button>
            </div>
            <div class="dish-footer">
              <span class="dish-price">${formatCurrency(currentSize.price)}</span>
              <button type="button" class="btn-add-dish" data-action="add-to-cart" data-id="${item.id}">
                + Chọn món
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function addToCart(itemId) {
  const dish = MENU_ITEMS.find((m) => m.id === itemId);
  if (!dish) return;

  const sizeKey = state.selectedSize[itemId] || "nho";
  const sizeInfo = dish.sizes[sizeKey];
  const cartKey = `${itemId}__${sizeKey}`;

  const existing = state.cart.find((entry) => entry.key === cartKey);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      key: cartKey,
      id: dish.id,
      sizeKey,
      name: dish.name,
      sizeLabel: sizeInfo.label,
      price: sizeInfo.price,
      qty: 1
    });
  }

  saveCart();
  renderCart();
  showToast(`Đã thêm ${dish.name} (${sizeInfo.label})`);
}

function updateCartItemQty(cartKey, delta) {
  const idx = state.cart.findIndex((entry) => entry.key === cartKey);
  if (idx === -1) return;

  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }

  saveCart();
  renderCart();
}

function buildOrderMessage() {
  if (state.cart.length === 0) return "";

  const lines = ["Chào quán Cơm Gà Phú Yên, mình muốn đặt:"];
  let total = 0;

  state.cart.forEach((item) => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    lines.push(`- ${item.qty}x ${item.name} (${item.sizeLabel}) - ${formatCurrency(subtotal)}`);
  });

  lines.push(`Tổng cộng: ${formatCurrency(total)}`);

  const note = orderNoteEl.value.trim();
  if (note) {
    lines.push(`Ghi chú: ${note}`);
  }

  return lines.join("\n");
}

function renderCart() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  headerCartCount.textContent = totalCount;
  floatingCartCount.textContent = totalCount;
  floatingCartTotal.textContent = formatCurrency(totalPrice);
  floatingCartBar.hidden = totalCount === 0;

  if (state.cart.length === 0) {
    cartEmpty.hidden = false;
    cartFooter.hidden = true;
    cartItemsList.innerHTML = "";
    orderMessagePreview.textContent = "";
    cartTotalEl.textContent = "0đ";
    return;
  }

  cartEmpty.hidden = true;
  cartFooter.hidden = false;
  cartTotalEl.textContent = formatCurrency(totalPrice);

  cartItemsList.innerHTML = state.cart
    .map(
      (item) => `
        <li class="cart-item">
          <div class="cart-item-info">
            <strong>${item.name} (${item.sizeLabel})</strong>
            <small>${formatCurrency(item.price)} / phần</small>
          </div>
          <div class="cart-item-controls">
            <button type="button" class="qty-btn" data-action="dec" data-key="${item.key}" aria-label="Giảm số lượng">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-key="${item.key}" aria-label="Tăng số lượng">+</button>
          </div>
        </li>
      `
    )
    .join("");

  orderMessagePreview.textContent = buildOrderMessage();
}

function openCart() {
  cartBackdrop.hidden = false;
  cartDrawer.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartBackdrop.hidden = true;
  cartDrawer.hidden = true;
  document.body.style.overflow = "";
}

async function copyOrderMessage() {
  const msg = buildOrderMessage();
  if (!msg) return;

  try {
    await navigator.clipboard.writeText(msg);
    showToast("Đã copy tin nhắn! Dán vào Zalo để gửi quán nhé.");
  } catch {
    const temp = document.createElement("textarea");
    temp.value = msg;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    showToast("Đã copy tin nhắn đặt món!");
  }
}

function updateCardSize(cardEl, itemId, sizeKey) {
  const dish = MENU_ITEMS.find((m) => m.id === itemId);
  const sizeInfo = dish && dish.sizes[sizeKey];
  if (!cardEl || !sizeInfo) return;

  state.selectedSize[itemId] = sizeKey;

  cardEl.querySelectorAll(".size-option").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.size === sizeKey);
  });

  const priceEl = cardEl.querySelector(".dish-price");
  if (priceEl) {
    priceEl.textContent = formatCurrency(sizeInfo.price);
  }
}

// Event Listeners
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.filter = btn.dataset.filter;
    filterButtons.forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });
    renderMenu();
  });
});

menuGrid.addEventListener("click", (e) => {
  const target = e.target.closest("button");
  if (!target) return;

  const { action, id, size } = target.dataset;
  if (action === "select-size" && id && size) {
    const cardEl = target.closest(".dish-card");
    updateCardSize(cardEl, id, size);
  } else if (action === "add-to-cart" && id) {
    addToCart(id);
  }
});

cartItemsList.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const { action, key } = btn.dataset;
  if (action === "inc") updateCartItemQty(key, 1);
  if (action === "dec") updateCartItemQty(key, -1);
});

orderNoteEl.addEventListener("input", () => {
  orderMessagePreview.textContent = buildOrderMessage();
});

openCartBtn.addEventListener("click", openCart);
floatingCartBar.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
copyOrderBtn.addEventListener("click", copyOrderMessage);
zaloOrderBtn.addEventListener("click", async (e) => {
  e.preventDefault();
  await copyOrderMessage();
  window.open(zaloOrderBtn.href, "_blank", "noopener,noreferrer");
});
clearCartBtn.addEventListener("click", () => {
  state.cart = [];
  saveCart();
  renderCart();
  showToast("Đã xóa toàn bộ giỏ hàng");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !cartDrawer.hidden) {
    closeCart();
  }
});

menuToggleBtn.addEventListener("click", () => {
  const isHidden = mobileNav.hidden;
  mobileNav.hidden = !isHidden;
  menuToggleBtn.setAttribute("aria-expanded", String(isHidden));
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.hidden = true;
    menuToggleBtn.setAttribute("aria-expanded", "false");
  });
});

// Init
renderMenu();
renderCart();
