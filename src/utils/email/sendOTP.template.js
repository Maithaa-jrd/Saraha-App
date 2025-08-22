export const otpTEMP = ({ otp } = {}) => {
  return `
    <div style="font-family: Arial, sans-serif; font-size: 16px; color: #333;">
        <h2>OTP Verification</h2>
        <p>Your one-time password (OTP) is: <strong>${otp}</strong></p>
        <p>Please enter this OTP within 10 minutes to complete the verification process.</p>
    </div>
    `;
};
