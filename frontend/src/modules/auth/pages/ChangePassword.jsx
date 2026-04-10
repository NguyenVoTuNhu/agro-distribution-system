import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { validatePasswordConfirmation } from '../../../utils/validate';

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    const validationError = validatePasswordConfirmation(newPassword, confirmPassword);
    if (validationError) {
      setError(validationError);
      setSuccess('');
      return;
    }

    setError('');
    setSuccess('Mật khẩu đã được cập nhật thành công.');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => navigate('/profile'), 1200);
  }

  return (
    <div>
      <h1>Đổi mật khẩu</h1>
      <form onSubmit={handleSubmit}>
        <Input label="Mật khẩu cũ" type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
        <Input label="Mật khẩu mới" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <Input label="Xác nhận mật khẩu mới" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {success && <p style={{ color: 'green' }}>{success}</p>}
        <Button type="submit">Cập nhật mật khẩu</Button>
      </form>
    </div>
  );
}
