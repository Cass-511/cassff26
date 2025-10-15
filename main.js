// --- Utilidades básicas ---
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// Formato de moneda: $199.00 MXN
const money = (n) =>
  n.toLocaleString("es-MX", { style: "currency", currency: "MXN" }) + " MXN";

// ========== “Base de datos” DEMO de usuarios ==========
const USERS_KEY = "demo_users";
const SIGNUP_PREFILL_KEY = "signup_email";

const Users = {
  all()    { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); },
  save(ls) { localStorage.setItem(USERS_KEY, JSON.stringify(ls)); },
  find(email){ return this.all().find(u => u.email.toLowerCase() === email.toLowerCase()); },
  add({name, email, password}){
    const ls = this.all();
    ls.push({ name, email, password, ts: Date.now() });
    this.save(ls);
  }
};

// --- Auth demo (sin backend) ---
function isLogged() {
  return !!localStorage.getItem("demo_token") || !!sessionStorage.getItem("demo_token");
}
function login({ email, remember }) {
  const token = JSON.stringify({ email, ts: Date.now() });
  if (remember) localStorage.setItem("demo_token", token);
  else sessionStorage.setItem("demo_token", token);
}
function logout() {
  localStorage.removeItem("demo_token");
  sessionStorage.removeItem("demo_token");
  location.href = "login.html";
}

// --- Catálogo (igual que tenías) ---
const PRODUCTS = [
  { id: "mx-kit",  name: "Camiseta MX 2026 ",   category: "camisetas",     price: 1900, tags: ["México", "Edición 2026"], img: "https://tse2.mm.bing.net/th/id/OIP.exh4uoV8Zy0JmP-yPzdYRgHaHa?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
  { id: "usa-kit", name: "Camiseta USA 2026 ",  category: "camisetas",     price: 2000, tags: ["Estados Unidos", "Dry-Fit"], img: "https://resources.claroshop.com/medios-plazavip/t1/1717527294AURORAFJ4278100PHSFH0012000jpg" },
  { id: "can-kit", name: "Camiseta CAN 2026 ",  category: "camisetas",     price: 1799, tags: ["Canadá", "Ligera"], img: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgIunvkkJBeszPnmJYEGKj3Htd0XhA3BI9VxpWTk_x7fpArmYW0OFa-PGlt1pA3VJxAGorRBiKHW28RHtc9MBqSW0unOJOd_v_hlJC4Ot9p9RFwCPKCN0WbiYka4AYhARHn5iLuKIPpoUKGntQOlCxUlvXVZwmsSMn-zLQQav3eFkm1s7Xo17vRvDGNzU5w/s1600/en-exclusiva-se-filtra-informacion-sobre-la-camiseta-visitante-de-espana-para-el-mundial-2026-primera-maqueta.jpg" },
  { id: "bola-2026", name: "Balón Oficial 2026", category: "balones",      price: 2499, tags: ["Match ball", "FIFA Quality Pro"], img: "https://editorial.uefa.com/resources/0296-1d05d1e9264c-144cc28eca8d-1000/ucl_web_ball.jpeg" },
  { id: "mini-bal", name: "Mini Balón Sedes 2026", category: "balones",    price: 700,  tags: ["Coleccionable", "Sedes"], img: "https://tse3.mm.bing.net/th/id/OIP.YhxG22AghDfIx4EbfWmXfQHaEK?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
  { id: "pinpack",  name: "Set Pins Sedes (MX/USA/CAN)", category: "coleccionables", price: 299, tags: ["Ed. limitada"], img: "https://tse4.mm.bing.net/th/id/OIP.4EANvqBWxrNhlVo14MGmSAHaHa?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
  { id: "poster",   name: "Póster Arte Oficial 2026", category: "coleccionables", price: 299, tags: ["Arte", "Edición 2026"], img: "https://www.record.com.mx/sites/default/files/inline-images/GoQa6YrWAAAxro_.jpeg" },
  { id: "bufanda",  name: "Bufanda Mundial 2026", category: "coleccionables", price: 199, tags: ["Oficial", "Unisex"], img: "https://ganapromo.com/wp-content/uploads/2024/02/seleccion-nacional-gana-1-de-90-bufandas-conmemorativas-de-nuestro-mundial-2026.jpeg" },
  { id: "tee-sedes", name: "Playera Sedes 2026", category: "camisetas",    price: 799, tags: ["México", "Adidas"], img: "https://www.elgrafico.com/__export/1742417310783/sites/prensagrafica/img/2025/03/19/mexico_copa_crop1742417310236.jpg_20896918.jpg" },
  { id: "balon",    name: "Balón Oficial 2026", category: "balones",       price: 499, tags: ["Rendimiento", "Calidad"], img: "https://www.debate.com.mx/__export/1718291711331/sites/debate/img/2024/06/13/liga_mx.jpg_242310155.jpg" }
];

// --- Carrito ---
const Cart = {
  key: "cart_fifa2026",
  get() { return JSON.parse(localStorage.getItem(this.key) || "[]"); },
  save(items) { localStorage.setItem(this.key, JSON.stringify(items)); updateCartCount(); },
  add(product, qty = 1) {
    const items = this.get();
    const idx = items.findIndex(i => i.id === product.id);
    if (idx >= 0) items[idx].qty += qty;
    else items.push({ id: product.id, qty, price: product.price, name: product.name, img: product.img });
    this.save(items);
  },
  remove(id) {
    const items = this.get().filter(i => i.id !== id);
    this.save(items);
  },
  total() {
    return this.get().reduce((t, i) => t + i.qty * i.price, 0);
  }
};

function updateCartCount(){
  const el = $("#cartCount");
  if (!el) return;
  const count = Cart.get().reduce((n, i) => n + i.qty, 0);
  el.textContent = count;
}

// ==== Cierre del carrito al click fuera y con Esc ====
const cartDialog = document.querySelector('dialog.modal');     // <dialog> del carrito si existe
const cartCard   = cartDialog?.querySelector('.card');
if (cartDialog && cartCard) {
  cartDialog.addEventListener('click', (e) => {
    const r = cartCard.getBoundingClientRect();
    const fuera = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (fuera) cartDialog.close();
  });
  cartDialog.addEventListener('cancel', (e) => { e.preventDefault(); cartDialog.close(); });
}

// --- Render catálogo ---
function renderProducts(list) {
  const grid = $("#grid");
  if (!grid) return;
  grid.innerHTML = "";
  list.forEach(p => {
    const el = document.createElement("article");
    el.className = "product";
    el.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <div class="info">
        <div class="badges">
          ${p.tags.map(t => `<span class="badge">${t}</span>`).join("")}
          <span class="badge">${p.category}</span>
        </div>
        <h3>${p.name}</h3>
        <div class="meta">
          <span class="price">${money(p.price)}</span>
        </div>
        <div class="qty">
          <div class="stepper">
            <button aria-label="menos" data-step="-1">−</button>
            <span class="count">1</span>
            <button aria-label="más" data-step="1">+</button>
          </div>
          <button class="btn btn-primary add">Agregar</button>
        </div>
      </div>
    `;
    let qty = 1;
    const countEl = $(".count", el);
    $$(".stepper button", el).forEach(b=>{
      b.addEventListener("click", ()=>{
        qty = Math.max(1, qty + Number(b.dataset.step));
        countEl.textContent = qty;
      });
    });
    $(".add", el).addEventListener("click", ()=>{
      Cart.add(p, qty);
      const modal = $("#cartModal");
      if (modal && !modal.open) modal.showModal();
      renderCart();
    });
    grid.appendChild(el);
  });
}

// --- Filtros y búsqueda ---
function applyFilters(){
  const q = ($("#q")?.value || "").trim().toLowerCase();
  const cat = $("#filterCategory")?.value || "all";
  const sort = $("#sortBy")?.value || "featured";

  let list = PRODUCTS.filter(p =>
    (cat === "all" || p.category === cat) &&
    (q === "" || [p.name, p.category, ...p.tags].join(" ").toLowerCase().includes(q))
  );

  switch (sort){
    case "priceAsc": list.sort((a,b)=> a.price - b.price); break;
    case "priceDesc": list.sort((a,b)=> b.price - a.price); break;
    case "nameAsc": list.sort((a,b)=> a.name.localeCompare(b.name, "es")); break;
    default: break; // featured
  }
  renderProducts(list);
}

// --- Render carrito modal ---
function renderCart(){
  const container = $("#cartItems");
  const totalEl = $("#cartTotal");
  if (!container || !totalEl) return;

  const items = Cart.get();
  container.innerHTML = items.length ? "" : `<p class="muted">Tu carrito está vacío.</p>`;

  items.forEach(i=>{
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <img src="${i.img}" alt="${i.name}">
      <div>
        <strong>${i.name}</strong><br>
        <small class="muted">${money(i.price)} c/u</small>
      </div>
      <span>x${i.qty}</span>
      <button class="icon-btn" title="Eliminar">🗑️</button>
    `;
    $("button", row).addEventListener("click", ()=>{ Cart.remove(i.id); renderCart(); });
    container.appendChild(row);
  });

  totalEl.textContent = money(Cart.total());
  updateCartCount();
}

// ================== LOGIN + SIGNUP ==================
function openSignup(){ $("#signupModal")?.showModal(); }
function closeSignup(){ $("#signupModal")?.close(); }

document.addEventListener("DOMContentLoaded", ()=>{
  // Prefill desde un registro reciente
  const prefill = localStorage.getItem(SIGNUP_PREFILL_KEY);
  if (prefill && $("#email")) {
    $("#email").value = prefill;
    localStorage.removeItem(SIGNUP_PREFILL_KEY);
  }

  // ------ Página Login ------
  const onLogin = $("#loginForm");
  if (onLogin){
    if (isLogged()) location.href = "productos.html";

    // abrir/cerrar modal
    $("#openSignup")?.addEventListener("click", openSignup);
    $("#closeSignup")?.addEventListener("click", closeSignup);

    // Crear cuenta
    $("#signupForm")?.addEventListener("submit", (e)=>{
      e.preventDefault();
      const name  = $("#su_name").value.trim();
      const email = $("#su_email").value.trim();
      const pass  = $("#su_pass").value;
      const pass2 = $("#su_pass2").value;
      const terms = $("#su_terms").checked;

      if (!name || !email || pass.length < 6 || pass !== pass2 || !terms){
        alert("Revisa tu información:\n• Completa todos los campos\n• Contraseña mínimo 6 caracteres\n• Ambas contraseñas deben coincidir\n• Acepta los términos");
        return;
      }
      if (Users.find(email)){
        alert("Ya existe una cuenta con ese correo.");
        return;
      }
      Users.add({ name, email, password: pass });
      localStorage.setItem(SIGNUP_PREFILL_KEY, email); // para rellenar el login
      closeSignup();
      // Redirige a login (por si estuvieras en otra página)
      location.href = "login.html";
    });

    // Iniciar sesión
    onLogin.addEventListener("submit", (e)=>{
      e.preventDefault();
      const email = $("#email").value.trim();
      const pass  = $("#password").value;
      const remember = $("#remember").checked;

      const existing = Users.find(email);
      // Si hay usuarios guardados, pedimos match. Si no hay ninguno, dejamos pasar (demo).
      const haveUsers = Users.all().length > 0;
      if (haveUsers) {
        if (!existing){ alert("No existe una cuenta con ese correo. Crea una primero."); return; }
        if (existing.password !== pass){ alert("Contraseña incorrecta."); return; }
      } else {
        if (pass.length < 6){ alert("Contraseña mínima de 6 caracteres."); return; }
      }
      login({ email, remember });
      location.href = "productos.html";
    });

    // OAuth (demo)
    $$("[data-oauth]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        login({ email: `${btn.dataset.oauth}@demo.dev`, remember: true });
        location.href = "productos.html";
      });
    });
  }

  // ------ Página de productos ------
  if ($("#grid")){
    if (!isLogged()) location.href = "login.html";

    $("#logout")?.addEventListener("click", logout);
    $("#cartBtn")?.addEventListener("click", ()=> $("#cartModal").showModal());
    $("#checkout")?.addEventListener("click", ()=>{
      alert("¡Gracias por tu compra!");
      localStorage.removeItem(Cart.key);
      renderCart();
    });

    $("#q")?.addEventListener("input", applyFilters);
    $("#clearSearch")?.addEventListener("click", ()=>{ $("#q").value=""; applyFilters(); });
    $("#filterCategory")?.addEventListener("change", applyFilters);
    $("#sortBy")?.addEventListener("change", applyFilters);

    applyFilters();
    renderCart();
  }
});