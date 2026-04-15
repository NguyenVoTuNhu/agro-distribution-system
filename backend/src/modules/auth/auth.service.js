const db = require('../../config/database');
const jwt = require('jsonwebtoken');

const SECRET = 'secret_key'; // 👉 sau đưa vào .env

const authService = {
  async login(username, password) {
    const [rows] = await db.execute(
      'SELECT * FROM Users WHERE username = ?',
      [username]
    );

    const user = rows[0];

    if (!user || user.password !== password) {
      throw new Error('Sai tài khoản hoặc mật khẩu');
    }

    // 🔥 tạo token
    const token = jwt.sign(
      {
        id: user.user_id,
        role: user.role_id
      },
      SECRET,
      { expiresIn: '1d' }
    );

    return {
      token,
      user: {
        id: user.user_id,
        username: user.username,
        role: user.role_id
      }
    };
  },
  
};

module.exports = authService;