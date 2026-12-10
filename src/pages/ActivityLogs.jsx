import { useState } from 'react';
import { Alert, useLoad } from '../ui.jsx';

export default function ActivityLogs() {
  const [q, setQ] = useState('');
  const [applied, setApplied] = useState('');
  const { data, err } = useLoad('/activity-logs?take=200' + (applied ? `&action=${encodeURIComponent(applied)}` : ''));
  return (
    <>
      <div className="head">
        <h1>سجل النشاط</h1>
        <form className="row" onSubmit={(e) => { e.preventDefault(); setApplied(q); }}>
          <input style={{ width: 220 }} placeholder="فلترة بالعملية (مثلًا JobOrders)" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn">بحث</button>
        </form>
      </div>
      <Alert msg={err} />
      <section className="card"><div className="scroll"><table>
        <thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>التفاصيل</th></tr></thead>
        <tbody>
          {(data || []).map((l) => (
            <tr key={l.logId}>
              <td>{new Date(l.logDate).toLocaleString('ar-EG')}</td><td>{l.userName}</td>
              <td>{l.action}</td><td dir="ltr" style={{ textAlign: 'right' }}>{l.logDetails}</td>
            </tr>
          ))}
          {data && !data.length && <tr><td colSpan="4" className="lbl">مفيش سجلات</td></tr>}
        </tbody>
      </table></div></section>
    </>
  );
}
