import nodemailer from 'nodemailer';

function gerarHtmlInstitucional({ titulo, saudacao, introducao, detalhes, rodapeNota, ctaTexto, ctaUrl }) {
  const linhasHtml = (detalhes || [])
    .map(
      (item) => `
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e4e4e7; font-size: 13px; color: #52525b; width: 38%;">
            <strong>${item.rotulo}</strong>
          </td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e4e4e7; font-size: 13px; color: #18181b; font-family: ${
            item.mono ? 'monospace' : 'inherit'
          };">
            ${item.valor}
          </td>
        </tr>
      `
    )
    .join('');

  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${titulo}</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px; background-color:#ffffff; border:1px solid #e4e4e7; border-radius:12px; overflow:hidden;">
          <!-- Barra superior identidade Grupo Precision -->
          <tr>
            <td style="background-color:#2D2E32; padding: 20px 28px; border-bottom: 3px solid #2B547E;">
              <div style="font-size:18px; font-weight:700; color:#ffffff; letter-spacing:-0.01em;">
                PrecManager
              </div>
              <div style="font-size:10px; font-weight:700; color:#a1a1aa; letter-spacing:0.18em; text-transform:uppercase; margin-top:4px;">
                GRUPO PRECISION • ENGENHARIA E CONSULTORIA
              </div>
            </td>
          </tr>

          <!-- Conteúdo principal -->
          <tr>
            <td style="padding: 28px;">
              <h2 style="margin:0 0 12px 0; font-size:18px; color:#18181b;">${titulo}</h2>
              <p style="margin:0 0 14px 0; font-size:14px; color:#27272a; line-height:1.5;">
                ${saudacao}
              </p>
              <p style="margin:0 0 20px 0; font-size:14px; color:#3f3f46; line-height:1.5;">
                ${introducao}
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e4e4e7; border-radius:8px; overflow:hidden; margin-bottom:24px; background-color:#fafafa;">
                ${linhasHtml}
              </table>

              ${
                ctaUrl
                  ? `
              <div style="text-align:center; margin: 24px 0;">
                <a href="${ctaUrl}" target="_blank" style="display:inline-block; background-color:#2B547E; color:#ffffff; text-decoration:none; font-weight:600; font-size:14px; padding:12px 26px; border-radius:8px;">
                  ${ctaTexto || 'Acessar Portal PrecManager'}
                </a>
              </div>
              `
                  : ''
              }

              ${
                rodapeNota
                  ? `<p style="margin:20px 0 0 0; font-size:12px; color:#71717a; line-height:1.5;">${rodapeNota}</p>`
                  : ''
              }
            </td>
          </tr>

          <!-- Rodapé -->
          <tr>
            <td style="background-color:#f9fafb; padding:16px 28px; border-top:1px solid #e4e4e7; font-size:11px; color:#71717a; text-align:center;">
              Grupo Precision • Portal Técnico PrecManager<br/>
              E-mail automático enviado por <strong>portal@precisiontopografia.com</strong>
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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação ausente.' });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return res.status(500).json({
      error: 'Variáveis SMTP não configuradas na Vercel (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS).',
    });
  }

  try {
    const {
      to,
      subject,
      text,
      titulo,
      saudacao,
      introducao,
      detalhes,
      rodapeNota,
      ctaTexto,
      ctaUrl,
    } = req.body || {};

    if (!to || !subject) {
      return res.status(400).json({ error: 'Destinatário (to) e assunto (subject) são obrigatórios.' });
    }

    const portNumber = parseInt(SMTP_PORT, 10) || 587;
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: portNumber,
      secure: portNumber === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    const html = titulo
      ? gerarHtmlInstitucional({
          titulo,
          saudacao: saudacao || 'Olá!',
          introducao: introducao || '',
          detalhes: detalhes || [],
          rodapeNota: rodapeNota || '',
          ctaTexto: ctaTexto || 'Acessar Portal PrecManager',
          ctaUrl: ctaUrl || 'https://prec-manager.vercel.app',
        })
      : undefined;

    await transporter.sendMail({
      from: `"Grupo Precision • PrecManager" <${SMTP_USER}>`,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      text: text || '',
      html,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Erro ao enviar e-mail SMTP:', err);
    return res.status(500).json({
      error: 'Falha no envio via servidor SMTP.',
      detail: err.message,
    });
  }
}
