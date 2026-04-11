import { register } from '../../api.js';
import state, { saveUserToStorage } from '../../state.js';
import { navigateTo } from '../../router.js';
import { showAlert } from '../../utils.js';

const RegisterView = {
  async render() {
    return `
      <div class="row justify-content-center">
        <div class="col-lg-6">
          <div class="card shadow-sm border-0">
            <div class="card-body p-4">
              <h2 class="h4 mb-3">Đăng ký</h2>
              <form id="registerForm">
                <div class="mb-3">
                  <label class="form-label">Họ và tên</label>
                  <input type="text" id="registerName" class="form-control" required />
                </div>
                <div class="mb-3">
                  <label class="form-label">Email</label>
                  <input type="email" id="registerEmail" class="form-control" required />
                </div>
                <div class="mb-3">
                  <label class="form-label">Mật khẩu</label>
                  <input type="password" id="registerPassword" class="form-control" required />
                </div>
                <button class="btn btn-outline-success w-100" type="submit">Đăng ký</button>
              </form>
              <div class="mt-4 text-center">
                <a href="#/login">Đã có tài khoản? Đăng nhập</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    document.getElementById('registerForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value.trim();
        const response = await register({ name, email, password });
        saveUserToStorage(response.user);
        showAlert('Đăng ký thành công', 'success');
        navigateTo('#/');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });
  },
};

export default RegisterView;
