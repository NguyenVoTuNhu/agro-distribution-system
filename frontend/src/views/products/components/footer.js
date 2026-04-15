export default function renderFooter(container) {
  container.innerHTML = `
    <footer class="footer">

      <div class="footer-container">

        <div class="footer-col">
          <h3>CraftJewel</h3>
          <p>Trang sức handmade tinh tế, dành riêng cho bạn ✨</p>
        </div>

        <div class="footer-col">
          <h4>Liên kết</h4>
          <ul>
            <li><a href="#">Trang chủ</a></li>
            <li><a href="#">Sản phẩm</a></li>
            <li><a href="#">Giới thiệu</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Hỗ trợ</h4>
          <ul>
            <li><a href="#">Chính sách bảo hành</a></li>
            <li><a href="#">Đổi trả</a></li>
            <li><a href="#">Liên hệ</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Liên hệ</h4>
          <p>Email: support@craftjewel.com</p>
          <p>Hotline: 0123 456 789</p>
        </div>

      </div>

      <div class="footer-bottom">
        <p>© 2026 CraftJewel. All rights reserved.</p>
      </div>

    </footer>
  `;
}