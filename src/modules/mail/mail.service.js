const transporter = require('../../config/mailer');
const { accountEmailTemplate } = require('./mail.template');

const mailService = {

  /* =========================================================
     SEND ACCOUNT EMAIL
  ========================================================= */
  async sendAccountEmail(email, password) {
    const html = accountEmailTemplate({ email, password });

    await transporter.sendMail({
      from: `"Agro System" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🌿 Your Account Has Been Created',
      html,
    });
  },

};

module.exports = mailService;