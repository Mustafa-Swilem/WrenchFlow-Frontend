import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api.js';

export const AR = {
  Open: 'مفتوح', InProgress: 'قيد التنفيذ', Completed: 'مكتمل', Cancelled: 'ملغي',
  Pending: 'بانتظار الموافقة', Approved: 'موافق عليه', Rejected: 'مرفوض',
  Unpaid: 'غير مدفوعة', PartiallyPaid: 'مدفوعة جزئيًا', Paid: 'مدفوعة',
  Low: 'بسيطة', Medium: 'متوسطة', Critical: 'حرجة',
};
const COLOR = { Open: 'o', Pending: 'o', InProgress: 'p', Completed: 'c', Approved: 'c',
  Cancelled: 'x', Rejected: 'x', Unpaid: 'x', PartiallyPaid: 'p', Paid: 'c', Low: 'o', Medium: 'p', Critical: 'x' };

export const Chip = ({ v }) => <span className={`chip ${COLOR[v] || 'o'}`}>{AR[v] || v}</span>;
export const Alert = ({ msg }) => (msg ? <div className="alert">{msg}</div> : null);
export const fmt = (d) => (d ? new Date(d).toLocaleDateString('ar-EG') : '-');

// بيجيب بيانات من الـ API (path = null يعني متجيبش حاجة)
export function useLoad(path) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const reload = useCallback(
    () => (path ? api(path).then(setData).catch((e) => setErr(e.message)) : Promise.resolve()),
    [path]
  );
  useEffect(() => { reload(); }, [reload]);
  return { data, err, reload };
}

export const OrdersTable = ({ rows }) => (
  <div className="scroll">
    <table>
      <thead><tr><th>#</th><th>السيارة</th><th>العميل</th><th>الحالة</th><th>الاستقبال</th><th>التاريخ</th></tr></thead>
      <tbody>
        {rows.map((o) => (
          <tr key={o.jobOrderId}>
            <td><Link to={`/job-orders/${o.jobOrderId}`}>{o.jobOrderId}</Link></td>
            <td>{o.plateNumber}</td><td>{o.customerName}</td>
            <td><Chip v={o.status} /></td><td>{o.receivedByName}</td><td>{fmt(o.createdDate)}</td>
          </tr>
        ))}
        {!rows.length && <tr><td colSpan="6" className="lbl">مفيش بيانات</td></tr>}
      </tbody>
    </table>
  </div>
);
