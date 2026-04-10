import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/common/Button';

export default function Profile() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }

  return (
    <div>
      <h1>Thông tin tài khoản</h1>
      <p>Họ và tên: {user.name || 'Chưa có'}</p>
      <p>Email: {user.email || 'Chưa có'}</p>
      <p>Vai trò: {user.role || 'Khách hàng'}</p>
      <Button onClick={() => navigate('/change-password')}>Đổi mật khẩu</Button>
      <Button className="btn-danger" onClick={handleLogout}>Đăng xuất</Button>
    </div>
  );
}
