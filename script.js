/* -----------------------------
   FOOTLAB PRO (LocalStorage + CRUD + Filters + Search + Description modal)
-------------------------------- */

const STORAGE_KEY = "footlab_products_v1";

/** Prodotti demo (se non c'è ancora nulla in localStorage) */
const DEFAULT_PRODUCTS = [
  {
    name: "AC Milan 24/25 Home",
    price: 79.99,
    size: "M",
    img: "https://store.acmilan.com/cdn/shop/files/774984-A81_01_5ffcb456-3e57-4c72-8221-c4b58715f31e.jpg?v=1744277566&width=900",
    desc: "Iconiche strisce rossonere, taglio moderno e dettagli premium. Perfetta per match day e streetwear."
  },
  {
    name: "Inter 24/25 Home",
    price: 74.99,
    size: "L",
    img: "https://www.intersport.it/cdn/shop/files/S5587107_409.jpg?v=1768515746&width=1440",
    desc: "Blu e nero con pattern dinamico. Un classico rivisitato con vibes futuristiche."
  },
  {
    name: "Juventus 24/25 Home",
    price: 84.99,
    size: "XL",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuT1WRH_Uso2kFQmj_GEgzrr4mZbdbZzajjw&s",
    desc: "Bianco e nero pulito, stile minimal e aggressivo. Look elegante, anima da campioni."
  },
  {
    name: "Napoli 24/25 Home",
    price: 69.99,
    size: "S",
    img: "https://store.sscnapoli.it/cdn/shop/files/01-Home-25-26.png?v=1769360408&width=800",
    desc: "Azzurro Napoli con dettagli moderni. Fresca, leggera, perfetta per l’estate e lo stadio."
  },
  {
    name: "FC Barcelona 24/25 Home",
    price: 89.99,
    size: "M",
    img: "https://www.cisalfasport.it/on/demandware.static/-/Sites-cisalfa-master/default/dw77a6c4e1/cisalfa/files/S5856096-456/image/S5856096_456.jpg",
    desc: "Half-and-half iconico con tocchi gold. Una maglia che si nota subito."
  },
  {
    name: "Real Madrid 24/25 Home",
    price: 94.99,
    size: "L",
    img: "https://calcioitalia.com/_next/image?url=https%3A%2F%2Fcalcioitalia.com%2Fmedia%2Fimage%2F86%2Fec%2F257adc89c8cc94b5dc8c4e1aceaf.jpeg&w=3840&q=75",
    desc: "Total white + dettagli neri: pulita, regale, senza tempo. Per chi vuole classe assoluta."
  },
  {
    name: "Manchester City 24/25 Home",
    price: 82.99,
    size: "S",
    img: "https://www.cisalfasport.it/on/demandware.static/-/Sites-cisalfa-master/default/dw556a423f/cisalfa/files/S5700569-01/image/S5700569_01.jpg",
    desc: "Sky blue brillante, fit comodo e stile moderno. Perfetta per look sporty-chic."
  },
  {
    name: "AS Roma 24/25 Home",
    price: 76.99,
    size: "XL",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0EguTy2IlvJaQhaMNdTztKAYhcoY7Sy1Oow&s",
    desc: "Bordeaux con dettagli gold: vibe storica e premium. Eleganza da capitale."
  }
];

/* -----------------------------
   STATE
-------------------------------- */
let products = loadProducts();
let editIndex = null;

/* -----------------------------
   DOM
-------------------------------- */
const shop = document.getElementById("shop");
const searchInput = document.getElementById("searchInput");
const priceFilter = document.getElementById("priceFilter");
const sizeFilter = document.getElementById("sizeFilter");

const btnAdd = document.getElementById("btnAdd");
const btnReset = document.getElementById("btnReset");

const productModal = document.getElementById("productModal");
const productModalTitle = document.getElementById("productModalTitle");
const btnCloseProductModal = document.getElementById("btnCloseProductModal");
const btnCancelProduct = document.getElementById("btnCancelProduct");
const btnSaveProduct = document.getElementById("btnSaveProduct");

const nameInput = document.getElementById("nameInput");
const priceInput = document.getElementById("priceInput");
const sizeInput = document.getElementById("sizeInput");
const imgInput = document.getElementById("imgInput");
const descInput = document.getElementById("descInput");

const descModal = document.getElementById("descModal");
const btnCloseDescModal = document.getElementById("btnCloseDescModal");
const btnCloseDesc = document.getElementById("btnCloseDesc");
const descTitle = document.getElementById("descTitle");
const descImg = document.getElementById("descImg");
const descSize = document.getElementById("descSize");
const descPrice = document.getElementById("descPrice");
const descBody = document.getElementById("descBody");

const toast = document.getElementById("toast");

/* -----------------------------
   INIT
-------------------------------- */
renderProducts(products);
wireEvents();

/* -----------------------------
   EVENTS
-------------------------------- */
function wireEvents() {
  searchInput.addEventListener("input", applyFilters);
  priceFilter.addEventListener("change", applyFilters);
  sizeFilter.addEventListener("change", applyFilters);

  btnAdd.addEventListener("click", () => openProductModal(false));
  btnReset.addEventListener("click", resetDemo);

  btnCloseProductModal.addEventListener("click", closeProductModal);
  btnCancelProduct.addEventListener("click", closeProductModal);
  btnSaveProduct.addEventListener("click", saveProduct);

  btnCloseDescModal.addEventListener("click", closeDescModal);
  btnCloseDesc.addEventListener("click", closeDescModal);

  // Chiudi modal cliccando fuori
  productModal.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
  });
  descModal.addEventListener("click", (e) => {
    if (e.target === descModal) closeDescModal();
  });

  // Shortcut carino: ⌘K / Ctrl+K per focus ricerca
  document.addEventListener("keydown", (e) => {
    const isK = e.key.toLowerCase() === "k";
    if ((e.ctrlKey || e.metaKey) && isK) {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === "Escape") {
      closeProductModal();
      closeDescModal();
    }
  });
}

/* -----------------------------
   RENDER
-------------------------------- */
function renderProducts(list) {
  shop.innerHTML = "";

  if (!list.length) {
    shop.innerHTML = `
      <div class="card" style="grid-column: 1/-1;">
        <div class="cardBody">
          <h3>Nessun risultato</h3>
          <div class="meta">
            <span class="pill">Prova a cambiare filtri o ricerca</span>
          </div>
        </div>
      </div>
    `;
    return;
  }

  list.forEach((p, indexInFiltered) => {
    // ATTENZIONE: per le azioni serve l'indice reale dentro products.
    // Quindi lo ricaviamo per match (semplice e ok per questo progetto).
    const realIndex = products.findIndex(x =>
      x.name === p.name && x.price === p.price && x.size === p.size && x.img === p.img
    );

    const safeDesc = (p.desc || "").trim();
    const hasDesc = safeDesc.length > 0;

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.img}" alt="${escapeHtml(p.name)}" loading="lazy" />
      <div class="cardBody">
        <div class="titleRow">
          <h3>${escapeHtml(p.name)}</h3>
        </div>

        <div class="meta">
          <span class="pill">Taglia ${escapeHtml(p.size)}</span>
          <span class="pill accent">€${Number(p.price).toFixed(2)}</span>
        </div>

        <div class="actions">
          <button class="btn" data-action="desc" ${hasDesc ? "" : "disabled"}>Descrizione</button>
          <button class="btn ghost" data-action="edit">Modifica</button>
          <button class="btn danger" data-action="del">Elimina</button>
        </div>
      </div>
    `;

    card.querySelector('[data-action="desc"]').addEventListener("click", () => openDescModal(p));
    card.querySelector('[data-action="edit"]').addEventListener("click", () => editProduct(realIndex));
    card.querySelector('[data-action="del"]').addEventListener("click", () => deleteProduct(realIndex));

    shop.appendChild(card);
  });
}

/* -----------------------------
   FILTERS (search + size + sort)
-------------------------------- */
function applyFilters() {
  let filtered = [...products];

  const q = searchInput.value.toLowerCase().trim();
  const size = sizeFilter.value;
  const price = priceFilter.value;

  if (q) {
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q));
  }
  if (size) {
    filtered = filtered.filter(p => p.size === size);
  }
  if (price === "low") filtered.sort((a, b) => a.price - b.price);
  if (price === "high") filtered.sort((a, b) => b.price - a.price);

  renderProducts(filtered);
}

/* -----------------------------
   MODAL: ADD/EDIT
-------------------------------- */
function openProductModal(isEdit) {
  productModal.classList.remove("hidden");
  productModal.setAttribute("aria-hidden", "false");

  productModalTitle.textContent = isEdit ? "Modifica maglia" : "Nuova maglia";

  if (!isEdit) {
    editIndex = null;
    nameInput.value = "";
    priceInput.value = "";
    sizeInput.value = "";
    imgInput.value = "";
    descInput.value = "";
  }

  setTimeout(() => nameInput.focus(), 0);
}

function closeProductModal() {
  if (!productModal.classList.contains("hidden")) {
    productModal.classList.add("hidden");
    productModal.setAttribute("aria-hidden", "true");
  }
}

function saveProduct() {
  const name = nameInput.value.trim();
  const price = Number(priceInput.value);
  const size = sizeInput.value.trim().toUpperCase();
  const img = imgInput.value.trim();
  const desc = descInput.value.trim();

  if (!name || !img || !desc || !size || !Number.isFinite(price)) {
    showToast("Compila tutti i campi (nome, prezzo, taglia, immagine, descrizione).");
    return;
  }

  const allowed = ["S", "M", "L", "XL"];
  if (!allowed.includes(size)) {
    showToast("Taglia non valida. Usa: S, M, L, XL.");
    return;
  }
  if (price <= 0) {
    showToast("Prezzo non valido.");
    return;
  }

  const newProduct = { name, price: Number(price.toFixed(2)), size, img, desc };

  if (editIndex !== null) {
    products[editIndex] = newProduct;
    showToast("Maglia aggiornata ✅");
  } else {
    products.push(newProduct);
    showToast("Maglia aggiunta ✅");
  }

  persistProducts();
  closeProductModal();
  applyFilters(); // mantiene filtri attivi
}

/* -----------------------------
   CRUD
-------------------------------- */
function editProduct(index) {
  const p = products[index];
  if (!p) return;

  editIndex = index;

  nameInput.value = p.name;
  priceInput.value = p.price;
  sizeInput.value = p.size;
  imgInput.value = p.img;
  descInput.value = p.desc || "";

  openProductModal(true);
}

function deleteProduct(index) {
  const p = products[index];
  if (!p) return;

  const ok = confirm(`Eliminare: "${p.name}"?`);
  if (!ok) return;

  products.splice(index, 1);
  persistProducts();
  applyFilters();
  showToast("Maglia eliminata 🗑️");
}

/* -----------------------------
   DESCRIPTION MODAL
-------------------------------- */
function openDescModal(p) {
  descTitle.textContent = p.name;
  descImg.src = p.img;
  descImg.alt = p.name;
  descSize.textContent = `Taglia ${p.size}`;
  descPrice.textContent = `€${Number(p.price).toFixed(2)}`;
  descBody.textContent = p.desc || "Nessuna descrizione.";

  descModal.classList.remove("hidden");
  descModal.setAttribute("aria-hidden", "false");
}

function closeDescModal() {
  if (!descModal.classList.contains("hidden")) {
    descModal.classList.add("hidden");
    descModal.setAttribute("aria-hidden", "true");
  }
}

/* -----------------------------
   LOCAL STORAGE
-------------------------------- */
function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULT_PRODUCTS];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_PRODUCTS];
    // piccola validazione base
    return parsed
      .filter(p => p && typeof p.name === "string")
      .map(p => ({
        name: String(p.name || "").trim(),
        price: Number(p.price || 0),
        size: String(p.size || "M").toUpperCase(),
        img: String(p.img || "").trim(),
        desc: String(p.desc || "").trim()
      }))
      .filter(p => p.name && p.img && p.desc && Number.isFinite(p.price));
  } catch {
    return [...DEFAULT_PRODUCTS];
  }
}

function persistProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function resetDemo() {
  const ok = confirm("Ripristinare i prodotti demo? (Cancella quelli salvati)");
  if (!ok) return;

  products = [...DEFAULT_PRODUCTS];
  persistProducts();
  applyFilters();
  showToast("Demo ripristinata ✨");
}

/* -----------------------------
   UI helpers
-------------------------------- */
let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2200);
}

// per evitare HTML injection nei nomi
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
