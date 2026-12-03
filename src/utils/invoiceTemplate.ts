import { formatCurrency, formatMonth, formatShortDate, getInvoiceStatus, getPaidAmount } from '@/data';
import { methodLabel } from '@/screens/shared/presentation';
import { colors, tones } from '@/theme';
import type { Child, Daycare, Invoice, Room, User } from '@/types/models';

export type InvoiceDocument = {
  invoice: Invoice;
  daycare: Daycare;
  child?: Child;
  room?: Room;
  guardian?: User;
};

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const statusStyle = {
  paid: { label: 'Paid', ...tones.green },
  unpaid: { label: 'Unpaid', ...tones.red },
  overdue: { label: 'Overdue', ...tones.honey },
} as const;

export function invoiceTemplate({ invoice, daycare, child, room, guardian }: InvoiceDocument) {
  const status = statusStyle[getInvoiceStatus(invoice)];
  const paid = getPaidAmount(invoice);
  const due = Math.max(invoice.amount - paid, 0);
  const issued = invoice.issuedAt ? formatShortDate(invoice.issuedAt.slice(0, 10)) : '—';
  const items = invoice.items ?? [{ label: invoice.description, detail: formatMonth(invoice.month), amount: invoice.amount }];

  const itemRows = items
    .map(
      (item) => `
        <tr>
          <td>${escape(item.label)}<div class="muted">${escape(item.detail)}</div></td>
          <td class="right">${formatCurrency(item.amount)}</td>
        </tr>`,
    )
    .join('');

  const paymentRows = invoice.payments.length
    ? invoice.payments
        .map(
          (p) => `
        <tr>
          <td>${formatShortDate(p.date)}</td>
          <td>${methodLabel[p.method]}${p.reference ? ` · ${escape(p.reference)}` : ''}</td>
          <td class="right">${formatCurrency(p.amount)}</td>
        </tr>`,
        )
        .join('')
    : '<tr><td colspan="3" class="muted">No payments recorded.</td></tr>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escape(invoice.number)}</title>
<style>
  @page { size: A4; margin: 18mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; color: ${colors.text}; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 16px; border-bottom: 4px solid ${colors.accent}; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .logo { width: 48px; height: 48px; border-radius: 12px; background: ${colors.accent}; color: ${colors.primary}; font-size: 22px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
  .name { font-size: 20px; font-weight: 800; margin: 0; }
  .name span { color: ${tones.honey.foreground}; }
  .muted { color: ${colors.textSecondary}; font-size: 11px; }
  .doc { text-align: right; }
  .doc h1 { margin: 0; font-size: 22px; }
  .badge { display: inline-block; margin-top: 6px; padding: 3px 10px; border-radius: 999px; font-weight: 700; background: ${status.background}; color: ${status.foreground}; }
  .grid { display: flex; gap: 16px; margin: 20px 0; }
  .box { flex: 1; padding: 12px; border-radius: 10px; background: ${colors.background}; }
  .box h3 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: ${colors.textSecondary}; }
  .box p { margin: 2px 0; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: ${colors.textOnPrimary}; background: ${colors.primary}; padding: 8px 10px; }
  td { padding: 8px 10px; border-bottom: 1px solid ${colors.border}; vertical-align: top; }
  .right { text-align: right; }
  .totals { margin-left: auto; width: 260px; }
  .totals td { border: none; padding: 4px 10px; }
  .totals .total td { font-size: 15px; font-weight: 800; border-top: 2px solid ${colors.primary}; padding-top: 8px; }
  h2 { font-size: 13px; margin: 0 0 8px; }
  .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid ${colors.border}; }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <div class="logo">CK</div>
      <div>
        <p class="name">Colmeia <span>Kids</span></p>
        <div><strong>${escape(daycare.name)} · ${escape(daycare.city)}</strong></div>
        <div class="muted">${escape(daycare.address)}</div>
        <div class="muted">NIF ${escape(daycare.taxNumber ?? '—')} · ${escape(daycare.phone)}</div>
      </div>
    </div>
    <div class="doc">
      <h1>Invoice</h1>
      <div><strong>${escape(invoice.number)}</strong></div>
      <div class="muted">Issued ${issued}</div>
      <div class="muted">Due ${formatShortDate(invoice.dueDate)}</div>
      <span class="badge">${status.label}</span>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <h3>Child</h3>
      <p><strong>${escape(child?.name ?? '—')}</strong></p>
      <p class="muted">${room ? `${escape(room.name)} room · ` : ''}${formatMonth(invoice.month)}</p>
    </div>
    <div class="box">
      <h3>Parent / guardian</h3>
      <p><strong>${escape(guardian?.name ?? '—')}</strong></p>
      ${guardian ? `<p class="muted">${escape(guardian.email)}</p>` : ''}
      ${guardian?.address ? `<p class="muted">${escape(guardian.address)}</p>` : ''}
    </div>
  </div>

  <table>
    <thead><tr><th>Description</th><th class="right">Amount</th></tr></thead>
    <tbody>${itemRows}</tbody>
  </table>

  <table class="totals">
    <tr><td>Total</td><td class="right">${formatCurrency(invoice.amount)}</td></tr>
    <tr><td>Paid</td><td class="right">${formatCurrency(paid)}</td></tr>
    <tr class="total"><td>Amount due</td><td class="right">${formatCurrency(due)}</td></tr>
  </table>

  <h2>Payments</h2>
  <table>
    <thead><tr><th>Date</th><th>Method</th><th class="right">Amount</th></tr></thead>
    <tbody>${paymentRows}</tbody>
  </table>

  <div class="footer muted">
    Payment methods: ${(invoice.methods ?? ['mbway', 'multibanco']).map((m) => methodLabel[m]).join(' / ')}
    · Entity 21 234 · Ref. ${escape(invoice.number.replace(/\D/g, '').slice(0, 9))}
  </div>
</body>
</html>`;
}
