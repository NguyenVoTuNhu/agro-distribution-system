import state from '../state.js';

const Navbar = {
  render() {
    const userName = state.user ? state.user.name || state.user.email : null;
    const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

    return `
      <nav class="navbar navbar-expand-lg navbar-dark bg-success shadow-sm">
        <div class="container">
          <a class="navbar-brand fw-bold" href="#/">Agro Distribution</a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu" aria-controls="navMenu" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="navMenu">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
              <li class="nav-item"><a class="nav-link" href="#/">Dashboard</a></li>
              <li class="nav-item"><a class="nav-link" href="#/products">Sản phẩm</a></li>
              <li class="nav-item"><a class="nav-link" href="#/orders">Đơn hàng</a></li>
              <li class="nav-item"><a class="nav-link" href="#/inventory">Tồn kho</a></li>
            </ul>
            <div class="d-flex align-items-center gap-2">
              ${cartCount ? `<a class="btn btn-outline-light btn-sm" href="#/orders">Giỏ hàng (${cartCount})</a>` : ''}
              ${userName ? `<span class="text-white me-2">${userName}</span>` : ''}
              ${userName ? '<button id="logoutBtn" class="btn btn-outline-light btn-sm">Đăng xuất</button>' : '<a class="btn btn-light btn-sm" href="#/login">Đăng nhập</a>'}
            </div>
          </div>
        </div>
      </nav>
    `;
  },

  afterRender() {
    document.getElementById('logoutBtn')?.addEventListener('click', (event) => {
      event.preventDefault();
      state.user = null;
      localStorage.removeItem('agro_user');
      window.location.hash = '#/login';
    });
  },
};

export default Navbar;
