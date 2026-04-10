import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';

export default function LoginForm() {
  return (
    <form>
      <Input label="Email" type="email" />
      <Input label="Mật khẩu" type="password" />
      <Button type="submit">Đăng nhập</Button>
    </form>
  );
}
