export interface OtpEmailTemplateParams {
  otp: string;
  name?: string;
  logoUrl?: string;
}

export function buildOtpEmailHtml({
  otp,
  name,
  logoUrl,
}: OtpEmailTemplateParams): string {
  const safeName = name?.trim() || "there";

  const brandHeader = logoUrl
    ? `<img src="${logoUrl}" alt="Toolify" width="36" height="36" style="display:inline-block;vertical-align:middle;border-radius:10px;object-fit:cover;margin-right:10px;" />
       <span style="font-size:20px;font-weight:800;color:#065f46;vertical-align:middle;letter-spacing:-0.3px;">Toolify</span>`
    : `<span style="display:inline-block;width:34px;height:34px;line-height:34px;text-align:center;border-radius:10px;background:linear-gradient(135deg,#059669,#10b981);color:#ffffff;font-weight:800;font-size:16px;vertical-align:middle;margin-right:10px;">T</span>
       <span style="font-size:20px;font-weight:800;color:#065f46;vertical-align:middle;letter-spacing:-0.3px;">Toolify</span>`;

  return `
    <div style="background-color:#f0fdf4;padding:28px 14px;font-family:'Segoe UI',Roboto,Arial,sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:500px;margin:0 auto;background:#ffffff;border-radius:18px;border:1px solid #bbf7d0;overflow:hidden;box-shadow:0 12px 30px rgba(5,150,105,0.08);">
        <tr>
          <td style="padding:22px 26px;background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%);border-bottom:1px solid #a7f3d0;">
            ${brandHeader}
          </td>
        </tr>
        <tr>
          <td style="padding:28px 26px;">
            <h2 style="margin:0 0 10px;font-size:21px;font-weight:700;color:#0f172a;">
              Verify your Toolify account
            </h2>
            <p style="margin:0 0 22px;font-size:14px;line-height:1.65;color:#475569;">
              Hi <strong style="color:#0f172a;">${safeName}</strong>, use the 6-digit verification code below to complete your sign-up. This code will expire in <strong style="color:#059669;">2 minutes</strong>.
            </p>

            <div style="background:linear-gradient(135deg,#ecfdf5 0%,#f0fdf4 100%);border:1.5px solid #34d399;border-radius:14px;padding:20px 16px;text-align:center;margin:0 0 22px;">
              <div style="font-size:32px;font-weight:800;letter-spacing:10px;color:#047857;font-family:Consolas,'Courier New',monospace;">
                ${otp}
              </div>
            </div>

            <p style="margin:0;font-size:12.5px;line-height:1.6;color:#64748b;">
              If you did not request this verification code, you can safely ignore this email. Your account remains secure.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 26px;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">
            <p style="margin:0;font-size:12px;font-weight:600;color:#475569;">
              Copyright &copy; 2026 Toolify. All rights reserved.
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;
}