import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/common/Button';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div>
      <h1>Chi tiết đơn hàng #{id}</h1>
      <p>Thông tin đơn hàng, sản phẩm, thanh toán và trạng thái vận chuyển.</p>
      <Button onClick={() => navigate('/orders')}>Quay về danh sách</Button>
    </div>
  );
}
