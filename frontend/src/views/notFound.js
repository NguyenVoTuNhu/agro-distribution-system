const NotFoundView = {
  async render() {
    return `
      <div class="text-center py-5">
        <h1 class="display-5">404</h1>
        <p class="lead text-muted">Trang bạn yêu cầu không tồn tại.</p>
        <a href="#/" class="btn btn-success">Quay lại trang chính</a>
      </div>
    `;
  },
};

export default NotFoundView;
