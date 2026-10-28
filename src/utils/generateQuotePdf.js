/**
 * generateQuotePdf.js
 * Generates a non-binding Enquiry & Technical Intake Receipt for Orac Systems.
 * Formatted for standard A4 / Letter PDF generation using the native browser engine.
 * Includes company letterhead, client details, reported scope, and clear non-binding notices.
 * Strictly excludes commercial pricing, statutory levies, currency totals, tenders, and approval language.
 */

export async function generateQuotePdf({
  items = [],
  form = {},
  urgent = false,
  referenceId,
} = {}) {
  if (typeof referenceId !== "string" || !referenceId.trim()) {
    throw new Error("A server-accepted enquiry reference is required for an intake receipt.");
  }
  const printWindow = window.open("", "_blank", "width=900,height=900,menubar=no,toolbar=no,status=no");
  if (!printWindow) {
    alert("Please allow popups to view and print the Orac Systems intake receipt.");
    return;
  }
  const ref = escapeHtml(referenceId.trim());
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Harare",
  });
  const timeStr = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Harare",
  });

  const clientName = form.name || "Not specified";
  const clientCompany = form.company || "Not specified";
  const clientLocation = form.siteLocation || "Not specified";
  const clientPhone = form.phone || "Not specified";
  const clientEmail = form.email || "Not specified";
  const clientCategory = form.serviceCategory || "Not specified";
  const clientMessage = form.message || "No additional scope notes supplied.";
  const logoUrl = new URL("/assets/real-images/Orac-Systems.png", window.location.origin).href;
  let logoSrc = logoUrl;
  try {
    const response = await fetch(logoUrl);
    if (!response.ok) throw new Error("Logo unavailable");
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    logoSrc = `data:image/png;base64,${btoa(binary)}`;
  } catch {
    // Keep the website asset URL as a fallback if the local image request fails.
  }

  const itemsRows = items.length > 0
    ? items.map((item, idx) => {
        const itemTitle = typeof item === "string" ? item : item.title || item.name || "Technical Scope Item";
        return `
        <tr>
          <td style="padding: 10px 14px; border: 1px solid #cbd5e1; font-weight: 700; color: #1F3B5B; text-align: center;">${idx + 1}</td>
          <td style="padding: 10px 14px; border: 1px solid #cbd5e1; font-weight: 700; color: #0f172a;">${escapeHtml(itemTitle)}</td>
          <td style="padding: 10px 14px; border: 1px solid #cbd5e1; color: #475569;">${escapeHtml(clientCategory)}</td>
          <td style="padding: 10px 14px; border: 1px solid #cbd5e1; color: #1F3B5B; font-weight: 600; text-align: center;">Logged for Technical Review</td>
        </tr>
      `;
      }).join("")
    : `
      <tr>
        <td style="padding: 10px 14px; border: 1px solid #cbd5e1; font-weight: 700; color: #1F3B5B; text-align: center;">1</td>
        <td style="padding: 10px 14px; border: 1px solid #cbd5e1; font-weight: 700; color: #0f172a;">No product or service selected; see scope notes</td>
        <td style="padding: 10px 14px; border: 1px solid #cbd5e1; color: #475569;">${escapeHtml(clientCategory)}</td>
        <td style="padding: 10px 14px; border: 1px solid #cbd5e1; color: #1F3B5B; font-weight: 600; text-align: center;">See scope notes</td>
      </tr>
    `;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Orac Systems Intake Receipt — ${ref}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 15mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      margin: 0;
      padding: 24px;
      background: #f8fafc;
      color: #0f172a;
      line-height: 1.5;
    }
    .page-sheet {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      padding: 36px 40px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      position: relative;
    }
    .print-actions {
      max-width: 800px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background: #1F3B5B;
      color: white;
      border-radius: 8px;
    }
    .btn-action {
      background: #3A86C0;
      color: white;
      border: none;
      padding: 8px 18px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn-close {
      background: rgba(255,255,255,0.15);
      color: white;
      border: 1px solid rgba(255,255,255,0.3);
      padding: 8px 14px;
      border-radius: 6px;
      font-size: 13px;
      cursor: pointer;
    }
    .watermark-banner {
      background: #f8fafc;
      border: 1px dashed #94a3b8;
      border-radius: 6px;
      padding: 8px 12px;
      text-align: center;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #64748b;
      margin-bottom: 20px;
    }
    @media print {
      body { background: white; padding: 0; }
      .page-sheet { box-shadow: none; border: none; padding: 0; max-width: 100%; }
      .print-actions { display: none !important; }
    }
    @media (max-width: 640px) {
      body { padding: 12px; }
      .page-sheet { padding: 22px 18px; }
      .print-actions { align-items: stretch; flex-direction: column; gap: 10px; }
      .print-actions > div:last-child { display: flex; flex-wrap: wrap; }
      .btn-action, .btn-close { flex: 1 1 150px; justify-content: center; }
      .watermark-banner { font-size: 10px; letter-spacing: 0.6px; }
    }
  </style>
</head>
<body>

  <!-- Controls Bar (Hidden during Print) -->
  <div class="print-actions">
    <div style="font-size: 13px; font-weight: 600;">
      Enquiry &amp; Technical Intake Receipt (Non-Binding) · <strong>${ref}</strong>
    </div>
    <div style="display: flex; gap: 8px;">
      <button class="btn-action" onclick="window.print()">
        🖨️ Print / Save as PDF
      </button>
      <button class="btn-close" onclick="window.close()">
        ✕ Close
      </button>
    </div>
  </div>

  <div class="page-sheet">
    <!-- Top Header Stripe -->
    <div style="height: 5px; background: linear-gradient(90deg, #1F3B5B 0%, #3A86C0 50%, #c99738 100%); margin-bottom: 20px; border-radius: 3px;"></div>

    <!-- Non-Binding Notice Banner -->
    <div class="watermark-banner">
      ACKNOWLEDGEMENT RECEIPT ONLY — NOT A COMMERCIAL OFFER
    </div>

    <!-- Letterhead -->
    <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1F3B5B; padding-bottom: 18px; margin-bottom: 22px;">
      <div>
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 6px;">
          <img src="${logoSrc}" alt="Orac Systems logo" width="48" height="48" style="object-fit: contain;" />
          <div>
            <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #1F3B5B; letter-spacing: -0.5px;">ORAC SYSTEMS</h1>
            <span style="font-size: 11px; font-weight: 700; color: #c99738; letter-spacing: 0.8px; text-transform: uppercase;">
              Handon Enterprises (Pvt) Ltd
            </span>
          </div>
        </div>
        <p style="margin: 4px 0 0; font-size: 11px; color: #64748b; line-height: 1.4;">
          Unit No 32E Kenmark Crescent, Bluffhill Industrial Park, Harare, Zimbabwe<br>
          Tel: +263 242 310 086/88 · 24/7 Breakdown: +263 777 851 134<br>
          Email: sales@oracsystems.co.zw · Web: www.oracsystems.co.zw
        </p>
      </div>

      <div style="text-align: right;">
        <span style="display: inline-block; background: ${urgent ? '#b00020' : '#1F3B5B'}; color: white; padding: 5px 12px; border-radius: 4px; font-size: 11px; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 6px;">
          ${urgent ? '🚨 ACTIVE BREAKDOWN ENQUIRY' : 'CLIENT ENQUIRY LODGEMENT'}
        </span>
        <div style="font-size: 11.5px; color: #64748b; margin-top: 4px; line-height: 1.4;">
          Reference No: <strong style="color: #0f172a; font-size: 12.5px;">${ref}</strong><br>
          Receipt generated: <strong>${dateStr}</strong><br>
          Time: <strong>${timeStr} CAT</strong><br>
        </div>
      </div>
    </div>

    <!-- Document Heading -->
    <div style="margin-bottom: 18px;">
      <h2 style="margin: 0 0 4px; font-size: 16px; color: #1F3B5B; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
        Enquiry &amp; Technical Intake Receipt (Non-Binding)
      </h2>
      <p style="margin: 0; font-size: 12px; color: #64748b;">
        This receipt confirms that your technical enquiry has been registered for evaluation by Orac Systems Sales and Engineering.
      </p>
    </div>

    <!-- Client Dossier -->
    <div style="background: #f1f5f9; border-radius: 6px; padding: 14px 18px; margin-bottom: 20px; border: 1px solid #e2e8f0;">
      <h3 style="margin: 0 0 10px; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.8px; color: #1F3B5B; font-weight: 800;">
        Client and site details
      </h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; font-size: 12.5px;">
        <div>
          <span style="color: #64748b;">Client Name:</span> <strong style="color: #0f172a;">${escapeHtml(clientName)}</strong>
        </div>
        <div>
          <span style="color: #64748b;">Company / Mine:</span> <strong style="color: #0f172a;">${escapeHtml(clientCompany)}</strong>
        </div>
        <div>
          <span style="color: #64748b;">Site Location:</span> <strong style="color: #0f172a;">${escapeHtml(clientLocation)}</strong>
        </div>
        <div>
          <span style="color: #64748b;">Direct Phone:</span> <strong style="color: #0f172a;">${escapeHtml(clientPhone)}</strong>
        </div>
        <div>
          <span style="color: #64748b;">Official Email:</span> <strong style="color: #0f172a;">${escapeHtml(clientEmail)}</strong>
        </div>
        <div>
          <span style="color: #64748b;">Operational Priority:</span> 
          <strong style="color: ${urgent ? '#b00020' : '#1F3B5B'}; font-weight: 800;">
            ${urgent ? 'Urgent technical review requested' : 'Standard technical review requested'}
          </strong>
        </div>
      </div>
    </div>

    <!-- Reported Scope Table -->
    <div style="margin-bottom: 20px;">
      <h3 style="margin: 0 0 8px; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.8px; color: #1F3B5B; font-weight: 800;">
        Reported Scope of Capabilities &amp; Services (${items.length})
      </h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px; border: 1px solid #cbd5e1;">
        <thead>
          <tr style="background: #1F3B5B; color: white;">
            <th style="padding: 9px 12px; text-align: center; width: 44px; font-size: 10.5px; text-transform: uppercase;">#</th>
            <th style="padding: 9px 12px; text-align: left; font-size: 10.5px; text-transform: uppercase;">Selected Product / Service</th>
            <th style="padding: 9px 12px; text-align: left; font-size: 10.5px; text-transform: uppercase;">Technical Category</th>
            <th style="padding: 9px 12px; text-align: center; width: 190px; font-size: 10.5px; text-transform: uppercase;">Intake Status</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>
    </div>

    <!-- Technical Scope Notes -->
    <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px;">
      <h4 style="margin: 0 0 6px; font-size: 11px; text-transform: uppercase; color: #1F3B5B; font-weight: 800; letter-spacing: 0.5px;">
        Customer Scope Notes &amp; Technical Directives:
      </h4>
      <p style="margin: 0; font-size: 12px; color: #334155; line-height: 1.55; white-space: pre-wrap;">${escapeHtml(clientMessage)}</p>
    </div>

    <!-- Next Steps Guidance -->
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px; font-size: 11.5px; color: #475569; line-height: 1.5;">
      <strong style="color: #1F3B5B; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px;">Next Operational Steps:</strong>
      <ol style="margin: 6px 0 0; padding-left: 20px;">
        <li><strong>Scope Evaluation:</strong> Technical Sales and Engineering review your reported parameters at Bluffhill Industrial Park, Harare.</li>
        <li><strong>Scope Clarification:</strong> An engineer will contact you if technical drawings, measurements, or a site inspection are required.</li>
        <li><strong>Controlled Quotation:</strong> If the scope can be quoted, Sales will prepare a separate controlled commercial quotation for review and approval.</li>
      </ol>
    </div>

    <!-- Mandatory Commercial Disclaimer (Exact Required Wording) -->
    <div style="border-top: 1px solid #cbd5e1; padding-top: 14px; margin-top: 18px;">
      <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 10px 14px; font-size: 11px; color: #7f1d1d; line-height: 1.5;">
        <strong style="display: block; margin-bottom: 2px; text-transform: uppercase; letter-spacing: 0.5px;">Important Notice:</strong>
        This receipt confirms that Orac Systems received your technical enquiry. It is not a quotation, price offer, invoice, purchase order, contract, or approval. Final scope, pricing, tax treatment, timing, and commercial terms are subject to review by Orac Systems Sales and Engineering.
      </div>
    </div>

    <!-- Bottom Footer Strip -->
    <div style="margin-top: 20px; padding-top: 10px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 10px; color: #94a3b8;">
      Orac Systems (Handon Enterprises Pvt Ltd) · Harare Bluffhill Industrial Park · Tel: +263 242 310 086/88 · 24/7 Breakdown: +263 777 851 134 · sales@oracsystems.co.zw
    </div>
  </div>

</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
