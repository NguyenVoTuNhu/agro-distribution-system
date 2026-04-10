import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name || !email || !password || password !== confirmPassword) {
      setError('Vui lòng điền đầy đủ thông tin và kiểm tra mật khẩu.');
      return;
    }

    localStorage.setItem('token', 'demo-token');
    localStorage.setItem('user', JSON.stringify({ name, email, role: 'customer' }));
    navigate('/dashboard');
  };

  return (
    <div>
      <h1>Đăng ký</h1>
      <form onSubmit={handleSubmit}>
        <Input label="Tên đại lý" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Mật khẩu" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Input label="Xác nhận mật khẩu" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <Button type="submit">Đăng ký</Button>
      </form>
    </div>
  );
}
