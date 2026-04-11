import { login } from '../../api.js';
import state, { saveUserToStorage } from '../../state.js';
import { navigateTo } from '../../router.js';
import { showAlert } from '../../utils.js';

const LoginView = {
  async render() {
    return `
      <div class="row justify-content-center">
        <div class="col-lg-6">
          <div class="card shadow-sm border-0">
            <div class="card-body p-4">
              <h2 class="h4 mb-3">Đăng nhập</h2>
              <form id="loginForm">
                <div class="mb-3">
                  <label class="form-label">Email</label>
                  <input type="email" id="loginEmail" class="form-control" required />
                </div>
                <div class="mb-3">
                  <label class="form-label">Mật khẩu</label>
                  <input type="password" id="loginPassword" class="form-control" required />
                </div>
                <button class="btn btn-success w-100" type="submit">Đăng nhập</button>
              </form>
              <div class="mt-4 d-flex justify-content-between">
                <a href="#/register">Đăng ký</a>
                <a href="#/forgot-password">Quên mật khẩu?</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    document.getElementById('loginForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();
        const response = await login({ email, password });
        saveUserToStorage(response.user);
        showAlert('Đăng nhập thành công', 'success');
        navigateTo('#/');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });
  },
};

export default LoginView;
