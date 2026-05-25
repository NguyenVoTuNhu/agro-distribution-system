const API = "/api/products";

let currentProduct = null;

/* ================= INIT ================= */
document.addEventListener("DOMContentLoaded", () => {
  loadProduct();

  initChat();
});

/* ================= GET ID ================= */
function getId() {
  return new URLSearchParams(window.location.search).get("id");
}

/* ================= LOAD PRODUCT ================= */
async function loadProduct() {
  const id = getId();
  const container = document.getElementById("productDetail");

  try {
    const res = await fetch(`${API}/${id}`);
    const data = await res.json();

    const p = data.data || data;
    currentProduct = p;

    const image =
      p.image?.URL ||
      p.image ||
      "/images/uploads/products/default.jpg";

    container.innerHTML = `
      <img src="${image}" />

      <div class="info">
        <h1>${p.ProductName}</h1>

        <div class="price">
          ${formatPrice(p.Price)}
        </div>

        <p class="desc">
          ${p.Description || "Chưa có mô tả"}
        </p>

        <p><b>Danh mục:</b> ${p.CategoryName || ""}</p>
        <p><b>Số lượng:</b> ${p.Quantity}</p>
      </div>
    `;

  } catch (err) {
    container.innerHTML = "<p>Lỗi tải sản phẩm</p>";
    console.error(err);
  }
}

/* ================= CHATBOX ================= */
function initChat() {
  const box = document.getElementById("aiChatBox");
  const openBtn = document.getElementById("openChatBtn");
  const closeBtn = document.getElementById("closeChat");
  const sendBtn = document.getElementById("sendChat");
  const input = document.getElementById("chatInput");
  const body = document.getElementById("chatBody");

  openBtn.onclick = () => box.style.display = "flex";
  closeBtn.onclick = () => box.style.display = "none";

  sendBtn.onclick = () => sendMessage();

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    addMsg(text, "user");
    input.value = "";

    // AI giả lập (sau này thay API AI thật)
    setTimeout(() => {
      const reply = generateReply(text);
      addMsg(reply, "bot");
    }, 500);
  }

  function addMsg(text, type) {
    const div = document.createElement("div");
    div.className = `msg ${type}`;
    div.innerText = text;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
  }
}

/* ================= SIMPLE AI LOGIC ================= */
function generateReply(text) {
  if (!currentProduct) return "Không có thông tin sản phẩm";

  const name = currentProduct.ProductName;

  if (text.includes("giá")) {
    return `Sản phẩm ${name} có giá ${formatPrice(currentProduct.Price)}`;
  }

  if (text.includes("công dụng")) {
    return currentProduct.Description || "Chưa có thông tin công dụng";
  }

  if (text.includes("còn hàng")) {
    return currentProduct.Quantity > 0
      ? "Sản phẩm còn hàng"
      : "Sản phẩm đã hết hàng";
  }

  return `Bạn muốn biết thêm gì về ${name}?`;
}

/* ================= FORMAT ================= */
function formatPrice(price) {
  return new Intl.NumberFormat("vi-VN").format(price) + "₫";
}