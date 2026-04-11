import { initApp } from './app.js';

initApp().catch((error) => {
  console.error('Không thể khởi tạo ứng dụng:', error);
  document.body.innerHTML = `<div class="alert alert-danger m-4">Lỗi khi khởi tạo frontend: ${error.message}</div>`;
});
