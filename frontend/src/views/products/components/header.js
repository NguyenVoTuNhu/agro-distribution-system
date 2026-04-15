export default function renderHeader(container) {
  container.innerHTML = `
    <header class="header">

      <div class="header-top">
        <h1 class="logo">CraftJewel</h1>

        <input 
          type="text" 
          placeholder="Tìm kiếm sản phẩm..." 
          class="search-input"
          id="search-input"
        />

        <div class="header-actions">
          <button class="btn">Đăng nhập</button>
          <button class="btn primary">Giỏ hàng</button>
        </div>
      </div>

      <nav class="navbar">
        <ul>
          <li><a href="#">Trang chủ</a></li>
          <li><a href="#">Dây chuyền</a></li>
          <li><a href="#">Vòng tay</a></li>
          <li><a href="#">Nhẫn</a></li>
          <li><a href="#">Khuyến mãi</a></li>
        </ul>
      </nav>

    </header>
  `;

  // 🎯 Event search (optional)
  const searchInput = container.querySelector('#search-input');
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const keyword = e.target.value;
      console.log("Search:", keyword);

      // 👉 bạn có thể gọi API search ở đây
      // searchProduct(keyword);
    }
  });
}