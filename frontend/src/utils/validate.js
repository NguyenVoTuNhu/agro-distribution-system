export function validatePasswordConfirmation(password, confirmPassword) {
  if (!password || !confirmPassword) {
    return 'Vui lòng nhập đầy đủ mật khẩu';
  }
  if (password !== confirmPassword) {
    return 'Mật khẩu xác nhận không khớp';
  }
  return null;
}
