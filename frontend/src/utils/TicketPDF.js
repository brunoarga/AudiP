import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';

export async function generateTicketPDF(ticket) {
  const doc = new jsPDF({ unit: 'mm', format: 'a5' });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const margin = 6;
  const cx = pw / 2;

  const dark = '#1a1a2e';
  const gray = '#888888';
  const lightGray = '#cccccc';

  // outer border
  doc.setDrawColor(lightGray);
  doc.setLineWidth(0.5);
  doc.rect(margin, margin, pw - margin * 2, ph - margin * 2);

  // header bar
  doc.setFillColor(dark);
  doc.rect(margin + 2, margin + 2, pw - margin * 2 - 4, 8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('AP | Auditorio', margin + 6, margin + 7.5);

  // title
  let y = margin + 16;
  doc.setTextColor(dark);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('TICKET DE ENTRADA', cx, y, { align: 'center' });
  y += 2;

  // dashed separator
  doc.setDrawColor(lightGray);
  doc.setLineWidth(0.3);
  doc.line(margin + 8, y, pw - margin - 8, y);
  y += 6;

  const TICKET_TYPE_LABELS = { ADULT: 'General Adulto', STUDENT: 'General Estudiante', CHILD: 'Menores (2-9 años)' };

  // info rows
  const labels = ['EVENTO', 'SALA', 'SECTOR', 'BUTACA', 'TIPO ENTRADA', 'FECHA', 'PRECIO'];
  const values = [
    ticket.movieTitle,
    ticket.roomName,
    ticket.sector || '—',
    '#' + ticket.seatNumber,
    TICKET_TYPE_LABELS[ticket.ticketType] || ticket.ticketType || '—',
    formatDate(ticket.showtimeDate),
    ticket.price != null ? '$' + Number(ticket.price).toFixed(2) : '—',
  ];

  for (let i = 0; i < labels.length; i++) {
    doc.setTextColor(gray);
    doc.setFontSize(6);
    doc.text(labels[i], margin + 8, y);
    y += 2.5;
    doc.setTextColor(dark);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(values[i], margin + 8, y);
    doc.setFont('helvetica', 'normal');
    y += 6;
  }

  // divider
  doc.setDrawColor(lightGray);
  doc.setLineWidth(0.3);
  doc.line(margin + 8, y, pw - margin - 8, y);
  y += 4;

  // reserved by
  doc.setTextColor('#666666');
  doc.setFontSize(7);
  doc.text('Reservado por: ' + ticket.bookedBy, margin + 8, y);
  y += 3.5;
  if (ticket.bookedByCareer) {
    doc.text('Tecnicatura: ' + ticket.bookedByCareer, margin + 8, y);
    y += 4;
  }

  // QR
  try {
    const qrDataUrl = await QRCode.toDataURL(
      'TICKET:' + ticket.ticketId + '|' + ticket.movieTitle + '|SALA:' + ticket.roomName + '|BUTACA:' + ticket.seatNumber,
      { width: 160, margin: 1 }
    );
    const qrSize = 30;
    const qrX = pw - margin - 8 - qrSize;
    const qrY = y - 2;

    doc.setDrawColor(lightGray);
    doc.setLineWidth(0.3);
    doc.rect(qrX - 1.5, qrY - 1.5, qrSize + 3, qrSize + 3);

    doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

    y = qrY + qrSize + 4;
  } catch (qrErr) {
    console.error('QR generation error:', qrErr);
    y += 2;
  }

  // footer separator
  doc.setDrawColor(lightGray);
  doc.setLineWidth(0.3);
  doc.line(margin + 8, y, pw - margin - 8, y);
  y += 4;

  doc.setTextColor('#999999');
  doc.setFontSize(6);
  doc.setFont('helvetica', 'italic');
  doc.text('Presente este ticket en la entrada. Válido solo para la función indicada.', cx, y, { align: 'center' });

  return doc;
}

function formatDate(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  return d.toLocaleDateString('es-AR') + ' ' + d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}
