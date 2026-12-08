export interface InvoicePayload {
  invoiceNumber: string;
  orderReference: string;
  studentName: string;
  studentPhone: string;
  studentUserId?: string;
  batchNo?: string;
  title: string;
  amount: number;
  utr: string;
  dateStr?: string;
}

export function openPrintableInvoice(inv: InvoicePayload): void {
  const dateDisplay =
    inv.dateStr ||
    new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>VS Educare Invoice - ${inv.invoiceNumber}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #F7F3EB; color: #2D1C12; padding: 32px; }
    .card { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #E8E0D2; border-radius: 18px; overflow: hidden; box-shadow: 0 10px 30px rgba(45,28,18,0.08); }
    .header { background: #C8521A; color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; }
    .header h1 { margin: 0; font-size: 22px; }
    .badge { background: #FFF3CD; color: #2D1C12; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; }
    .body { padding: 28px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; font-size: 13px; }
    .label { color: #7D6456; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-bottom: 3px; }
    .val { font-weight: 700; color: #2D1C12; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th { text-align: left; padding: 10px 12px; background: #FAF7F2; border-bottom: 1px solid #E8E0D2; color: #7D6456; font-size: 11px; text-transform: uppercase; }
    td { padding: 12px; border-bottom: 1px solid #F2ECE1; }
    .total { display: flex; justify-content: space-between; align-items: center; margin-top: 20px; padding: 14px 16px; background: #EAF4EE; border: 1px solid #C6E0D1; border-radius: 12px; }
    .portal-box { margin-top: 20px; padding: 14px 16px; background: #FCEFDF; border: 1px solid #F2DECD; border-radius: 12px; font-size: 13px; }
    .footer { margin-top: 24px; font-size: 11px; color: #7D6456; display: flex; justify-content: space-between; }
    @media print { body { background: #fff; padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div style="display:flex;align-items:center;gap:12px;">
        <img src="/images/logo.jpg" alt="VS Educare" style="width:44px;height:44px;border-radius:10px;background:#fff;object-fit:contain;padding:2px;" />
        <div>
          <h1>VS Educare</h1>
          <div style="font-size:12px;opacity:0.9;">Official Fee Receipt &amp; Tax Invoice</div>
        </div>
      </div>
      <span class="badge">PAID IN FULL</span>
    </div>
    <div class="body">
      <div class="grid">
        <div>
          <div class="label">Invoice Number</div>
          <div class="val">${inv.invoiceNumber}</div>
        </div>
        <div>
          <div class="label">Date</div>
          <div class="val">${dateDisplay}</div>
        </div>
        <div>
          <div class="label">Student Name</div>
          <div class="val">${inv.studentName}</div>
        </div>
        <div>
          <div class="label">Registered Mobile</div>
          <div class="val">${inv.studentPhone}</div>
        </div>
        <div>
          <div class="label">Order Reference</div>
          <div class="val">${inv.orderReference}</div>
        </div>
        <div>
          <div class="label">UPI UTR / Ref</div>
          <div class="val">${inv.utr}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Batch</th>
            <th style="text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${inv.title}</strong></td>
            <td>${inv.batchNo || 'Batch A1'}</td>
            <td style="text-align:right;"><strong>₹${inv.amount.toLocaleString('en-IN')}</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="total">
        <span style="font-weight:700;color:#18573B;">Total Amount Received (UPI: 8285568840@kotakbank)</span>
        <span style="font-size:20px;font-weight:900;color:#18573B;">₹${inv.amount.toLocaleString('en-IN')}</span>
      </div>

      ${
        inv.studentUserId
          ? `<div class="portal-box">
               <strong>Student Portal Login Access:</strong><br/>
               User ID: <strong>${inv.studentUserId}</strong> &nbsp;|&nbsp; Mobile Number: <strong>${inv.studentPhone}</strong><br/>
               Sign in at <strong>/student-portal</strong> using your User ID or Mobile Number to join live Google Meet classes.
             </div>`
          : ''
      }

      <div class="footer">
        <span>Support WhatsApp: +91 82855 68840</span>
        <span>This is a computer-generated receipt.</span>
      </div>

      <div class="no-print" style="margin-top:20px;text-align:right;">
        <button onclick="window.print()" style="background:#C8521A;color:#fff;border:none;padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer;">Print / Save as PDF</button>
      </div>
    </div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=800,height=900');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}
