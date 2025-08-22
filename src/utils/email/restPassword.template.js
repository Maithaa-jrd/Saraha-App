export const resetPasswordTEMP = ({ link } = {}) => {
  return `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: auto;">
        <h2 style="color: #333;">Reset Your Password</h2>
        <p>Hello,</p>
        <p>We received a request to reset your password. Click the button below to reset your password:</p>
        <a href="${link}" 
           style="display: inline-block; padding: 10px 15px; background: #007bff; color: #fff; text-decoration: none; border-radius: 5px;">
          Reset Password
        </a>
        <p>If you did not request this, you can ignore this email.</p>
        <p>Thanks,<br>Your Website Team</p>
      </div>
    `;
};
