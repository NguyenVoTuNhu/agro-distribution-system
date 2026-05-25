const form = document.getElementById('createUserForm');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const roleId = document.getElementById('roleId').value;

  if (!email || !roleId) {
    showAlert(
      'Vui lòng nhập đầy đủ các trường bắt buộc',
      'danger'
    );
    return;
  }

  try {

    const response = await fetch('/api/users', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('accessToken')}`
      },

      body: JSON.stringify({
        email,
        role_id: parseInt(roleId),

        full_name:
          document.getElementById('fullName').value,

        phone_number:
          document.getElementById('phoneNumber').value,

        gender:
          document.getElementById('gender').value,

        address:
          document.getElementById('address').value,

        date_of_birth:
          document.getElementById('dateOfBirth').value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Create user failed');
    }

    showAlert(
      '✅ Tạo tài khoản thành công. Mật khẩu đã gửi qua email.',
      'success'
    );

    form.reset();

    setTimeout(() => {
      window.location.href = '/admin/dashboard';
    }, 2000);

  } catch (err) {

    console.error(err);

    showAlert(
      err.message || 'Something went wrong',
      'danger'
    );
  }
});

/* ================= ALERT ================= */

function showAlert(message, type = 'success') {

  const container = document.getElementById('alertContainer');

  container.innerHTML = `
    <div class="alert alert-${type}">
      ${message}
    </div>
  `;
}