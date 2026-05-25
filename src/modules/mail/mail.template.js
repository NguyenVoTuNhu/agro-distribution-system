/* =========================================================
   ACCOUNT EMAIL TEMPLATE
========================================================= */
function accountEmailTemplate({ email, password }) {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Account Created</title>
  </head>

  <body style="margin:0;padding:0;background:#f4f6f8;font-family:Arial, sans-serif;">

    <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
      <tr>
        <td align="center">

          <!-- CARD -->
          <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1);">

            <!-- HEADER -->
            <tr>
              <td style="background:#2e7d32;padding:20px;text-align:center;color:white;">
                <h1 style="margin:0;font-size:24px;">🌿 Agro System</h1>
                <p style="margin:5px 0 0;font-size:14px;">Account Notification</p>
              </td>
            </tr>

            <!-- BODY -->
            <tr>
              <td style="padding:30px;color:#333;">

                <h2 style="margin-top:0;">Your Account Has Been Created</h2>

                <p style="font-size:14px;color:#555;">
                  Welcome! Your account has been successfully created. 
                  Please use the credentials below to login.
                </p>

                <!-- INFO BOX -->
                <table width="100%" style="background:#f9fafb;border:1px solid #e0e0e0;border-radius:8px;margin:20px 0;">
                  <tr>
                    <td style="padding:15px;">
                      <p style="margin:0;"><strong>Email:</strong> ${email}</p>
                      <p style="margin:10px 0 0;"><strong>Password:</strong> ${password}</p>
                    </td>
                  </tr>
                </table>

                <!-- WARNING -->
                <p style="font-size:13px;color:#d32f2f;margin-top:10px;">
                  ⚠ You must change your password after first login.
                </p>

                <!-- BUTTON -->
                <div style="text-align:center;margin:30px 0;">
                  <a href="http://localhost:5173/login"
                     style="background:#2e7d32;color:#fff;padding:12px 25px;
                     text-decoration:none;border-radius:6px;font-weight:bold;">
                     Login Now
                  </a>
                </div>

                <p style="font-size:12px;color:#999;">
                  If you did not request this account, please ignore this email.
                </p>

              </td>
            </tr>

            <!-- FOOTER -->
            <tr>
              <td style="background:#f1f1f1;padding:15px;text-align:center;font-size:12px;color:#777;">
                © 2026 Agro Distribution System
              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `;
}

module.exports = {
  accountEmailTemplate,
};