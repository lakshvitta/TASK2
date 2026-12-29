const MENU = [
  { id: 10, name: "Chai", cat: "Tea", price: 20, emoji: "☕", tag: "", customizable: false, desc: "Classic milk tea, served hot." },
  { id: 11, name: "Sulaimani", cat: "Tea", price: 15, emoji: "🍋", tag: "", customizable: false, desc: "Malabar black tea with lemon and spices." },
  { id: 12, name: "Ginger Tea", cat: "Tea", price: 20, emoji: "🫚", tag: "", customizable: false, desc: "Hot tea with fresh ginger." },
  { id: 13, name: "Coffee", cat: "Coffee", price: 25, emoji: "☕", tag: "", customizable: false, desc: "Hot milk coffee." },
  { id: 14, name: "Filter Coffee", cat: "Coffee", price: 40, emoji: "🤎", tag: "", customizable: false, desc: "South Indian style filter coffee." },
  { id: 15, name: "Black Coffee", cat: "Coffee", price: 20, emoji: "🖤", tag: "", customizable: false, desc: "Strong coffee without milk." },
  { id: 1, name: "Caramel Macchiato", cat: "Coffee", price: 240, emoji: "☕", tag: "Bestseller", customizable: true, desc: "Rich espresso layered with steamed milk and house caramel drizzle." },
  { id: 2, name: "Iced Pour-Over", cat: "Coffee", price: 210, emoji: "🧊", tag: "Single Origin", customizable: true, desc: "Chilled Ethiopian roast brewed slowly for crisp citrus notes." },
  { id: 3, name: "Classic Cappuccino", cat: "Coffee", price: 190, emoji: "🤎", tag: "", customizable: true, desc: "Double ristretto shot topped with velvety microfoam." },
  { id: 4, name: "Ceremonial Iced Matcha", cat: "Tea", price: 260, emoji: "🍵", tag: "Antioxidant", customizable: true, desc: "First-harvest Uji matcha whisked gently over ice." },
  { id: 5, name: "Spiced Masala Chai", cat: "Tea", price: 150, emoji: "🫖", tag: "House Special", customizable: true, desc: "Assam black tea simmered with cardamom, ginger & cinnamon." },
  { id: 6, name: "Butter Croissant", cat: "Bakery", price: 165, emoji: "🥐", tag: "Freshly Baked", customizable: false, desc: "Flaky, golden 27-layer French pastry served warm." },
  { id: 7, name: "Blueberry Muffin", cat: "Bakery", price: 175, emoji: "🧁", tag: "", customizable: false, desc: "Moist vanilla crumb bursting with wild blueberries & streusel." },
  { id: 8, name: "Avocado Sourdough Toast", cat: "Savory", price: 290, emoji: "🥑", tag: "Chef's Pick", customizable: false, desc: "Smashed avocado, chili flakes, microgreens & feta on sourdough." },
  { id: 9, name: "Pesto Panini", cat: "Savory", price: 270, emoji: "🥪", tag: "Hot Press", customizable: false, desc: "Grilled ciabatta with basil pesto, mozzarella & roasted tomato." }
];

let activeCategory = "All";
let searchQuery = "";
let cart = [];
let promoDiscountRate = 0;
let tipPercent = 0;
let paymentMethod = "UPI / QR";
let currentCustomItem = null;
let lastReceiptHtml = "";

function renderMenu() {
  const q = searchQuery.toLowerCase();
  const filtered = MENU.filter(item =>
    (activeCategory === "All" || item.cat === activeCategory) &&
    (item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)));

  document.getElementById("menuGrid").innerHTML = filtered.map(item => `
    <article class="menu-card">
      <div class="card-top">
        <span>${item.emoji}</span>
        ${item.tag ? `<span class="badge-tag">${item.tag}</span>` : ""}
        <span class="veg-dot" title="Vegetarian"></span>
      </div>
      <div class="card-body">
        <h3>${item.name}</h3>
        <p class="card-desc">${item.desc}</p>
        <div class="card-footer">
          <span class="price">₹${item.price}</span>
          <button class="btn btn-primary btn-sm" onclick="handleAddClick(${item.id})">
            ${item.customizable ? "Customize +" : "Add +"}
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

document.getElementById("categoryTabs").addEventListener("click", (e) => {
  if (!e.target.classList.contains("cat-pill")) return;
  document.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
  e.target.classList.add("active");
  activeCategory = e.target.dataset.cat;
  renderMenu();
});

document.getElementById("searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderMenu();
});

function handleAddClick(id) {
  const item = MENU.find(m => m.id === id);
  if (!item.customizable) {
    addToCart({ id: item.id, name: item.name, unitPrice: item.price, details: "Standard preparation", qty: 1 });
    showToast(`Added ${item.name} to order`);
    return;
  }
  currentCustomItem = item;
  document.getElementById("modalItemName").textContent = item.name;
  document.getElementById("modalItemPrice").textContent = `Base price: ₹${item.price}`;
  document.getElementById("itemCustomNote").value = "";
  document.querySelectorAll("#customModal .chip").forEach(c => c.classList.remove("selected"));
  document.querySelector('#customModal [data-type="size"][data-val="Regular"]').classList.add("selected");
  document.querySelector('#customModal [data-type="milk"][data-val="Whole Milk"]').classList.add("selected");
  document.getElementById("customModal").classList.add("open");
}

document.getElementById("customModal").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  const type = chip.dataset.type;
  if (type === "size" || type === "milk") {
    document.querySelectorAll(`#customModal [data-type="${type}"]`).forEach(c => c.classList.remove("selected"));
    chip.classList.add("selected");
  } else {
    chip.classList.toggle("selected");
  }
});

function confirmAddItem() {
  let extra = 0;
  const labels = [];
  document.querySelectorAll("#customModal .chip.selected").forEach(c => {
    extra += Number(c.dataset.extra);
    labels.push(c.dataset.val);
  });
  const note = document.getElementById("itemCustomNote").value.trim();
  if (note) labels.push(`Note: "${note}"`);
  addToCart({ id: currentCustomItem.id, name: currentCustomItem.name, unitPrice: currentCustomItem.price + extra, details: labels.join(" • "), qty: 1 });
  closeModal("customModal");
  showToast(`Added customized ${currentCustomItem.name}`);
}

function addToCart(newItem) {
  const existing = cart.find(c => c.id === newItem.id && c.details === newItem.details);
  if (existing) existing.qty += 1;
  else cart.push(newItem);
  renderCart();
}

function updateQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  renderCart();
}

function clearCart() {
  cart = [];
  promoDiscountRate = 0;
  document.getElementById("promoInput").value = "";
  renderCart();
}

function renderCart() {
  const list = document.getElementById("cartList");
  if (cart.length === 0) {
    list.innerHTML = `<div class="empty-cart">Your tray is empty.<br/>Select items from the menu to start ordering.</div>`;
  } else {
    list.innerHTML = cart.map((item, idx) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <div class="cart-item-meta">${item.details}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQty(${idx}, -1)">-</button>
            <span style="font-size:0.84rem; font-weight:600;">${item.qty}</span>
            <button class="qty-btn" onclick="updateQty(${idx}, 1)">+</button>
          </div>
        </div>
        <div style="font-weight:700; font-size:0.9rem;">₹${(item.unitPrice * item.qty).toFixed(2)}</div>
      </div>
    `).join("");
  }
  calculateBill();
}

function calculateBill() {
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const discount = subtotal * promoDiscountRate;
  const taxable = subtotal - discount;
  const tax = taxable * 0.05;
  const tip = taxable * (tipPercent / 100);
  const total = taxable + tax + tip;
  const set = (id, text) => document.getElementById(id).textContent = text;
  set("subVal", `₹${subtotal.toFixed(2)}`);
  document.getElementById("discRow").style.display = discount > 0 ? "flex" : "none";
  set("discVal", `-₹${discount.toFixed(2)}`);
  set("taxVal", `₹${tax.toFixed(2)}`);
  set("tipVal", `₹${tip.toFixed(2)}`);
  set("totalVal", `₹${total.toFixed(2)}`);
  return { subtotal, discount, tax, tip, total };
}

function applyPromo() {
  const code = document.getElementById("promoInput").value.trim().toUpperCase();
  if (code === "CAFE10") {
    promoDiscountRate = 0.10;
    showToast("Promo CAFE10 applied: 10% OFF!");
  } else {
    promoDiscountRate = 0;
    showToast("Invalid code. Try CAFE10");
  }
  calculateBill();
}

function setTip(percent, btn) {
  tipPercent = percent;
  document.querySelectorAll(".tip-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  calculateBill();
}

function selectPayment(method, el) {
  paymentMethod = method;
  document.querySelectorAll(".pay-opt").forEach(p => p.classList.remove("active"));
  el.classList.add("active");
}

function placeOrder() {
  if (cart.length === 0) {
    showToast("Please add at least one item before ordering.");
    return;
  }
  const bill = calculateBill();
  const orderId = "BH-" + Math.floor(1000 + Math.random() * 9000);
  const mode = document.getElementById("diningMode").value;
  const guest = document.getElementById("guestName").value.trim() || "Valued Guest";
  const note = document.getElementById("kitchenNote").value.trim();
  const time = new Date().toLocaleString();
  const line = (label, value) => `<div class="receipt-line"><span>${label}</span><span>${value}</span></div>`;
  const money = n => `₹${n.toFixed(2)}`;
  const hr = `<div class="receipt-hr"></div>`;

  const itemsHtml = cart.map(i => line(`${i.qty}x ${i.name}`, money(i.unitPrice * i.qty)) +
    `<div style="font-size:0.72rem; color:#666; margin-bottom:4px;">  ${i.details}</div>`).join("");

  lastReceiptHtml = `
    <div class="receipt-center"><strong>BREW & HEARTH CAFE</strong><br/>14 Roastery Lane, Indiranagar<br/>GSTIN: 29ABCDE1234F1Z5</div>
    ${hr}
    ${line("Order ID:", `<strong>${orderId}</strong>`)}
    ${line("Location:", mode)}
    ${line("Guest:", guest)}
    ${line("Date:", time)}
    ${hr}
    ${itemsHtml}
    ${note ? `<div style="font-size:0.74rem; margin-top:6px;"><strong>Note:</strong> ${note}</div>` : ""}
    ${hr}
    ${line("Subtotal", money(bill.subtotal))}
    ${bill.discount > 0 ? line("Discount (CAFE10)", "-" + money(bill.discount)) : ""}
    ${line("CGST (2.5%)", money(bill.tax / 2))}
    ${line("SGST (2.5%)", money(bill.tax / 2))}
    ${line("Barista Tip", money(bill.tip))}
    ${hr}
    <div class="receipt-line" style="font-size:1rem;"><strong>TOTAL PAID (${paymentMethod})</strong><strong>${money(bill.total)}</strong></div>
    ${paymentMethod === "UPI / QR" ? `<div class="upi-box"><strong>📱 Scan / Pay via UPI</strong><br/>UPI ID: brewhearth@okaxis • Ref: ${orderId}</div>` : ""}
    <div class="receipt-center" style="margin-top:12px;">Thank you for visiting Brew & Hearth! ☕</div>
  `;
  openLastReceipt();

  document.getElementById("trackerBox").style.display = "block";
  document.getElementById("trackerOrderId").textContent = `Order #${orderId} (${mode})`;
  const prep = document.getElementById("stepPrep");
  const ready = document.getElementById("stepReady");
  prep.textContent = "● Brewing";
  ready.textContent = "○ Ready";
  prep.className = ready.className = "";

  setTimeout(() => {
    prep.textContent = "✓ Brewed";
    ready.textContent = "✓ Ready to Serve!";
    prep.className = ready.className = "done";
    showToast(`Order #${orderId} is ready for ${mode}!`);
  }, 6000);

  clearCart();
}

function openLastReceipt() {
  if (!lastReceiptHtml) return;
  document.getElementById("receiptContent").innerHTML = lastReceiptHtml;
  document.getElementById("receiptModal").classList.add("open");
}

function sendServiceRequest(type) {
  const mode = document.getElementById("diningMode").value;
  if (type === "Wi-Fi Password") showToast("📶 Wi-Fi: BrewHearth_5G | Pass: freshroast2026");
  else showToast(`🔔 Request sent to staff: ${type} (${mode})`);
}

function openFeedbackModal() {
  document.getElementById("feedbackModal").classList.add("open");
}

function selectRating(stars, el) {
  document.querySelectorAll("#ratingChips .chip").forEach(c => c.classList.remove("selected"));
  el.classList.add("selected");
}

function submitFeedback() {
  document.getElementById("feedbackText").value = "";
  closeModal("feedbackModal");
  showToast("💛 Thank you! Your feedback was shared with our team.");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

renderMenu();