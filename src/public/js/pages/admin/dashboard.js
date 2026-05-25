let allUsers = [];

/* ================= LOAD DASHBOARD ================= */

async function loadDashboard() {

  try {

    const token = localStorage.getItem('accesstoken');

    const response = await fetch('/api/users', {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {

      if (response.status === 401) {
        window.location.href = '/auth/login';
        return;
      }

      const errorText = await response.text();

      console.error(errorText);
      throw new Error('Cannot load users');
    }

    const result = await response.json();

    /*
      IMPORTANT:
      API thường trả:
      {
        users: [...]
      }
    */

    allUsers = result.users || result.data || result;

    updateStats(allUsers);

    renderUsers(allUsers);

  } catch (err) {

    console.error(err);

    document.getElementById('usersTableBody').innerHTML = `
      <tr>
        <td colspan="7" class="loading">
          Lỗi tải dữ liệu
        </td>
      </tr>
    `;
  }
}

/* ================= UPDATE STATS ================= */

function updateStats(users) {

  document.getElementById('totalUsers').textContent =
    users.length;

  document.getElementById('activeUsers').textContent =
    users.filter(u => !u.is_locked).length;

  document.getElementById('lockedUsers').textContent =
    users.filter(u => u.is_locked).length;

}

/* ================= RENDER USERS ================= */

function renderUsers(users) {

  const tbody = document.getElementById('usersTableBody');

  if (!users.length) {

    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="loading">
          Không có dữ liệu
        </td>
      </tr>
    `;

    return;
  }

  tbody.innerHTML = users.map(user => `

    <tr>

      <td>#${user.id}</td>

      <td>${user.email}</td>

      <td>${user.full_name || '-'}</td>

      <td>${user.phone_number || '-'}</td>

      <td>
        <span class="badge badge-admin">
          ${user.role_name}
        </span>
      </td>

      <td>
        <span class="badge ${
          user.is_locked
            ? 'badge-danger'
            : 'badge-success'
        }">

          ${
            user.is_locked
              ? 'Locked'
              : 'Active'
          }

        </span>
      </td>

      <td>

        <div class="action-buttons">

          <a
            href="/admin/users/edit/${user.id}"
            class="btn-action"
          >
            ✏️
          </a>

          <button
            class="btn-action"
            onclick="toggleLock(${user.id}, ${user.is_locked})"
          >
            ${user.is_locked ? '🔓' : '🔒'}
          </button>

        </div>

      </td>

    </tr>

  `).join('');
}

/* ================= SEARCH ================= */

document
  .getElementById('searchUsers')
  .addEventListener('keyup', function(e) {

    const keyword = e.target.value.toLowerCase();

    const filtered = allUsers.filter(user => {

      return (
        user.email?.toLowerCase().includes(keyword) ||
        user.full_name?.toLowerCase().includes(keyword) ||
        user.phone_number?.includes(keyword)
      );
    });

    renderUsers(filtered);
  });

/* ================= LOCK USER ================= */

async function toggleLock(userId, currentStatus) {

  try {

    const token = localStorage.getItem('accesstoken');

    const response = await fetch(
      `/api/users/${userId}/lock`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          lock: !currentStatus
        })
      }
    );

    if (!response.ok) {
      throw new Error('Cannot update user');
    }

    loadDashboard();

  } catch (err) {

    console.error(err);

    alert(err.message);
  }
}

/* ================= INIT ================= */

document.addEventListener(
  'DOMContentLoaded',
  loadDashboard
);