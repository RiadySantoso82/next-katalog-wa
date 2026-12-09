export function wrapEmailLayout(content: string, badge?: string) {
  return `<!DOCTYPE html>
<html lang="id">
<body style="margin:0;padding:24px 12px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:500px;background:#fff;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden;">
          <tr>
            <td style="padding:20px 28px;border-bottom:1px solid #f1f5f9;background:#ecfdf5;">
              <strong style="font-size:19px;color:#059669;">KatalogWA</strong>
              ${
                badge
                  ? `<span style="float:right;padding:3px 10px;background:#059669;color:#fff;font-size:11px;font-weight:700;border-radius:99px;">${badge}</span>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;font-size:14px;line-height:1.6;">
              ${content}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}