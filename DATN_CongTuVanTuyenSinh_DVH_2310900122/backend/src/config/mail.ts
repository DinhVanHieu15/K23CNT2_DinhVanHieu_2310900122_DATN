import nodemailer, { type Transporter } from 'nodemailer';
import { env } from './env';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let transporter: Transporter | null = null;

function createMailTransporter() {
  if (transporter) {
    return transporter;
  }

  const host = process.env.EMAIL_HOST || 'smtp.gmail.com';
  const user = process.env.EMAIL_USER;
  const password = process.env.EMAIL_APP_PASSWORD;

  if (!host || !user || !password || password === 'REPLACE_WITH_NEW_GMAIL_APP_PASSWORD') {
    throw new Error('Chưa cấu hình EMAIL_HOST, EMAIL_USER và EMAIL_APP_PASSWORD trên server.');
  }

  transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: { user, pass: password },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 4000
  });

  return transporter;
}

export async function sendPasswordResetCode(email: string, code: string) {
  const recipient = email.trim().toLowerCase();
  if (!emailPattern.test(recipient)) {
    throw new Error('Địa chỉ email nhận mã không hợp lệ.');
  }

  const sender = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  if (!sender) {
    throw new Error('Chưa cấu hình địa chỉ email gửi trên server.');
  }

  await createMailTransporter().sendMail({
    from: sender,
    to: recipient,
    replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER,
    subject: 'Mã khôi phục mật khẩu - Cổng tuyển sinh UniAd AI Đại học DATNDVH',
    text: `Mã khôi phục mật khẩu của bạn là ${code}. Mã có hiệu lực trong ${env.resetPasswordExpiresMinutes} phút.`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;max-width:600px;margin:auto;border:1px solid #e2e8f0;padding:24px;border-radius:12px;">
        <h2 style="color:#0f2e59;margin-top:0;">Trường Đại học DATNDVH — UniAd AI</h2>
        <p>Xin chào quý khách,</p>
        <p>Bạn đã gửi yêu cầu đặt lại mật khẩu cho tài khoản trên Cổng thông tin Tuyển sinh UniAd AI. Mã xác thực một lần (OTP) của bạn là:</p>
        <div style="text-align:center;padding:16px 0;">
          <span style="font-size:32px;font-weight:800;letter-spacing:10px;color:#0f2e59;background:#f1f5f9;padding:8px 24px;border-radius:8px;display:inline-block;">${code}</span>
        </div>
        <p style="font-size:13px;color:#64748b;">Mã này có hiệu lực trong <strong>${env.resetPasswordExpiresMinutes} phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai. Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.</p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
        <p style="font-size:12px;color:#94a3b8;margin-bottom:0;">Ban Tuyển sinh — Trường Đại học DATNDVH | Hotline: 0359417365</p>
      </div>
    `
  });
}

/**
 * Gửi email xác nhận đăng ký tư vấn tuyển sinh thành công
 */
export async function sendConsultationConfirmationEmail(
  email: string,
  data: {
    requestId: number | string;
    candidateName: string;
    phone: string;
    programName?: string;
    methodName?: string;
  }
) {
  const recipient = email.trim().toLowerCase();
  if (!emailPattern.test(recipient)) return;

  const sender = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  if (!sender) return;

  await createMailTransporter().sendMail({
    from: sender,
    to: recipient,
    replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER,
    subject: `[Xác nhận đăng ký tư vấn #${data.requestId}] Trường Đại học DATNDVH`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;max-width:600px;margin:auto;border:1px solid #e2e8f0;padding:24px;border-radius:12px;">
        <div style="border-bottom:2px solid #102f4d;padding-bottom:12px;margin-bottom:16px;">
          <h2 style="color:#102f4d;margin:0;font-size:20px;">TRƯỜNG ĐẠI HỌC DATNDVH</h2>
          <p style="margin:4px 0 0;font-size:13px;color:#64748b;">Hệ thống Tuyển sinh & Cố vấn RAG Thông minh UniAd AI</p>
        </div>

        <p>Xin chào <strong>${data.candidateName}</strong>,</p>
        <p>Hệ thống đã tiếp nhận thành công phiếu đăng ký xét tuyển & tư vấn tuyển sinh năm 2026 của bạn. Dưới đây là thông tin chi tiết:</p>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:16px 0;">
          <table style="width:100%;font-size:13px;border-collapse:collapse;">
            <tr>
              <td style="padding:6px 0;color:#64748b;width:150px;">Mã phiếu tư vấn:</td>
              <td style="padding:6px 0;font-weight:bold;color:#102f4d;">#${data.requestId}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#64748b;">Họ và tên thí sinh:</td>
              <td style="padding:6px 0;font-weight:bold;">${data.candidateName}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#64748b;">Số điện thoại:</td>
              <td style="padding:6px 0;">${data.phone}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#64748b;">Ngành quan tâm:</td>
              <td style="padding:6px 0;font-weight:bold;color:#0284c7;">${data.programName || 'Đang cập nhật'}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#64748b;">Phương thức xét tuyển:</td>
              <td style="padding:6px 0;">${data.methodName || 'Xét học bạ THPT / Điểm thi tốt nghiệp'}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#64748b;">Trạng thái hồ sơ:</td>
              <td style="padding:6px 0;"><span style="background:#dbeafe;color:#1e40af;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:bold;">Đang chờ Cán bộ tiếp nhận</span></td>
            </tr>
          </table>
        </div>

        <p style="font-size:13px;color:#475569;">
          Cán bộ thuộc Ban Tuyển sinh DATNDVH sẽ liên hệ trực tiếp với bạn qua điện thoại hoặc Zalo trong vòng <strong>24 giờ làm việc</strong> để giải đáp chi tiết về chỉ tiêu, học phí và hướng dẫn chuẩn bị hồ sơ xét tuyển sớm.
        </p>

        <div style="margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
          <p style="margin:0;"><strong>Hội đồng Tuyển sinh — Trường Đại học DATNDVH</strong></p>
          <p style="margin:4px 0 0;">📍 Địa chỉ: Cổng Tuyển sinh Đại học DATNDVH, Hà Nội</p>
          <p style="margin:2px 0 0;">📞 Hotline tư vấn 24/7: <strong>0359417365</strong> | ✉️ Email: <strong>hieudinhvan464@gmail.com</strong></p>
        </div>
      </div>
    `
  });
}

/**
 * Gửi email chào mừng khi thí sinh đăng ký tài khoản mới
 */
export async function sendWelcomeEmail(email: string, fullName: string) {
  const recipient = email.trim().toLowerCase();
  if (!emailPattern.test(recipient)) return;

  const sender = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  if (!sender) return;

  await createMailTransporter().sendMail({
    from: sender,
    to: recipient,
    replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER,
    subject: 'Chào mừng bạn đến với Cổng tuyển sinh UniAd AI - Đại học DATNDVH',
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;max-width:600px;margin:auto;border:1px solid #e2e8f0;padding:24px;border-radius:12px;">
        <h2 style="color:#102f4d;margin-top:0;">Chào mừng bạn đến với Đại học DATNDVH!</h2>
        <p>Xin chào <strong>${fullName}</strong>,</p>
        <p>Chúc mừng bạn đã tạo tài khoản thành công trên Cổng thông tin Tuyển sinh & Cố vấn AI thông minh <strong>UniAd AI</strong>.</p>
        <p>Với tài khoản này, bạn có thể:</p>
        <ul style="font-size:13px;color:#334155;">
          <li>Trò chuyện trực tiếp với <strong>Trợ lý AI Tuyển sinh 24/7</strong> để tra cứu chỉ tiêu, điểm chuẩn và học bổng.</li>
          <li>Nộp và theo dõi trạng thái hồ sơ xét tuyển học bạ THPT.</li>
          <li>Kết nối trực tuyến với Cán bộ Tuyển sinh khi cần giải đáp thủ tục chuyên sâu.</li>
        </ul>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
        <p style="font-size:12px;color:#94a3b8;margin-bottom:0;">Ban Tuyển sinh — Trường Đại học DATNDVH | Hotline: 0359417365</p>
      </div>
    `
  });
}
