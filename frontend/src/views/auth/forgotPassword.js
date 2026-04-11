import { showAlert } from '../../utils.js';
import { navigateTo } from '../../router.js';

const ForgotPasswordView = {
  async render() {
    return `
      <div class="row justify-content-center">
        <div class="col-lg-6">
          <div class="card shadow-sm border-0">
            <div class="card-body p-4">
              <h2 class="h4 mb-3">Quên mật khẩu</h2>
              <p class="text-muted">Nhập email để nhận hướng dẫn đặt lại mật khẩu.</p>
              <form id="forgotForm">
                <div class="mb-3">
                  <label class="form-label">Email</label>
                  <input type="email" id="forgotEmail" class="form-control" required />
                </div>
                <button class="btn btn-success w-100" type="submit">Gửi yêu cầu</button>
              </form>
              <div class="mt-4 d-flex justify-content-between">
                <a href="#/login">Quay lại đăng nhập</a>
                <a href="#/register">Tạo tài khoản mới</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    document.getElementById('forgotForm')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = document.getElementById('forgotEmail').value.trim();
      if (!email) {
        showAlert('Vui lòng nhập email hợp lệ', 'warning');
        return;
      }
      showAlert(`Yêu cầu đặt lại mật khẩu đã gửi tới ${email}`, 'success');
      navigateTo('#/login');
    });
  },
};

export default ForgotPasswordView;
