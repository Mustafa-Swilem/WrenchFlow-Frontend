import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Chip, fmt, useLoad } from '../ui.jsx';

export default function Invoices() {
  const [s, setS] = useState('');
  const { data, err } = useLoad('/invoices' + (s ? `?status=${s}` : ''));
  return (
    <>
      <div className="head">
        <h1>الفواتير</h1>
        <select value={s} onChange={(e) => setS(e.target.value)}>
          <option value="">الكل</option><option value="Unpaid">غير مدفوعة</option>
          <option value="PartiallyPaid">مدفوعة جزئيًا</option><option value="Paid">مدفوعة</option>
        </select>
      </div>
      <Alert msg={err} />
      <section className="card"><div className="scroll"><table>
        <thead><tr><th>الفاتورة</th><th>السيارة</th><th>العميل</th><th>الإجمالي</th><th>المتبقي</th><th>الحالة</th><th>التاريخ</th></tr></thead>
        <tbody>
          {(data || []).map((x) => (
            <tr key={x.invoiceId}>
              <td><Link to={`/job-orders/${x.jobOrderId}`}>{x.invoiceNumber}</Link></td>
              <td>{x.plateNumber}</td><td>{x.customerName}</td><td>{x.totalAmount}</td><td>{x.remainingAmount}</td>
              <td><Chip v={x.status} /></td><td>{fmt(x.issueDate)}</td>
            </tr>
          ))}
          {data && !data.length && <tr><td colSpan="7" className="lbl">مفيش فواتير</td></tr>}
        </tbody>
      </table></div></section>
    </>
  );
}
