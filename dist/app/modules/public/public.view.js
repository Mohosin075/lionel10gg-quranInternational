"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderPolicyHtml = renderPolicyHtml;
function renderPolicyHtml(options) {
    const formattedDate = options.lastUpdated
        ? new Date(options.lastUpdated).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })
        : new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${options.title} - Quran International</title>
  <meta name="description" content="${options.title} for Quran International mobile and web applications." />
  <style>
    :root {
      --primary: #065f46;
      --primary-dark: #064e3b;
      --primary-light: #ecfdf5;
      --text: #1e293b;
      --text-muted: #64748b;
      --bg: #f8fafc;
      --card: #ffffff;
      --border: #e2e8f0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      line-height: 1.7;
      color: var(--text);
      background-color: var(--bg);
      padding: 24px 16px;
    }
    .wrapper {
      max-width: 1200px;
      margin: 0 auto;
      background: var(--card);
      border-radius: 20px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.03);
      border: 1px solid var(--border);
      overflow: hidden;
    }
    header {
      background: linear-gradient(135deg, #022c22 0%, #064e3b 50%, #047857 100%);
      color: #ffffff;
      padding: 44px 40px;
      border-bottom: 3px solid #10b981;
    }
    .badge {
      display: inline-block;
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 4px 12px;
      border-radius: 9999px;
      margin-bottom: 12px;
    }
    header h1 {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-bottom: 8px;
    }
    header .meta {
      font-size: 13px;
      color: #d1fae5;
    }
    .quick-links {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 16px 32px;
      background: #f1f5f9;
      border-bottom: 1px solid var(--border);
    }
    .quick-links a {
      font-size: 12px;
      font-weight: 600;
      color: var(--primary);
      text-decoration: none;
      padding: 6px 12px;
      border-radius: 8px;
      background: #ffffff;
      border: 1px solid var(--border);
      transition: all 0.15s ease;
    }
    .quick-links a:hover, .quick-links a.active {
      background: var(--primary);
      color: #ffffff;
      border-color: var(--primary);
    }
    .content {
      padding: 40px 32px;
    }
    .content h1 {
      font-size: 24px;
      color: #0f172a;
      margin-bottom: 16px;
      font-weight: 700;
    }
    .content h2 {
      font-size: 19px;
      color: #0f172a;
      margin-top: 32px;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border);
      font-weight: 700;
    }
    .content h3 {
      font-size: 16px;
      color: #334155;
      margin-top: 20px;
      margin-bottom: 8px;
      font-weight: 600;
    }
    .content p {
      margin-bottom: 16px;
      color: #334155;
    }
    .content ul, .content ol {
      margin-left: 24px;
      margin-bottom: 18px;
      color: #334155;
    }
    .content li {
      margin-bottom: 6px;
    }
    .content a {
      color: var(--primary);
      text-decoration: underline;
    }
    .content blockquote {
      border-left: 4px solid var(--primary);
      background: var(--primary-light);
      padding: 12px 18px;
      border-radius: 0 8px 8px 0;
      margin: 18px 0;
      font-style: italic;
    }
    footer {
      background: #f8fafc;
      padding: 24px 32px;
      border-top: 1px solid var(--border);
      text-align: center;
      font-size: 13px;
      color: var(--text-muted);
    }
    footer p {
      margin-bottom: 6px;
    }
    @media (max-width: 640px) {
      body {
        padding: 12px 8px;
      }
      header {
        padding: 24px 20px;
      }
      .content {
        padding: 24px 20px;
      }
      .quick-links {
        padding: 12px 20px;
      }
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <header>
      <div class="badge">Official Compliance Policy</div>
      <h1>${options.title}</h1>
      <div class="meta">Quran International &bull; Last Revised: ${formattedDate}</div>
    </header>

    <nav class="quick-links">
      <a href="/privacy-policy" class="${options.type.includes('privacy') ? 'active' : ''}">Privacy Policy</a>
      <a href="/terms-and-conditions" class="${options.type.includes('terms') ? 'active' : ''}">Terms &amp; Conditions</a>
      <a href="/data-deletion" class="${options.type.includes('deletion') ? 'active' : ''}">Data &amp; Account Deletion</a>
      <a href="/disclaimer" class="${options.type.includes('disclaimer') ? 'active' : ''}">Content Disclaimer</a>
      <a href="/refund-policy" class="${options.type.includes('refund') ? 'active' : ''}">Refund Policy</a>
      <a href="/contact" class="${options.type.includes('contact') ? 'active' : ''}">Support &amp; Contact</a>
    </nav>

    <main class="content">
      ${options.content}
    </main>

    <footer>
      <p>&copy; ${new Date().getFullYear()} Quran International. All rights reserved.</p>
      <p>Official Public Policy for Mobile App Distribution (Google Play Store &amp; Apple App Store).</p>
    </footer>
  </div>
</body>
</html>`;
}
