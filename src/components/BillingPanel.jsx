import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useMaybe } from '../hooks.js';
import { Alert, Chip, fmt } from '../ui.jsx';

// الفاتورة والمدفوعات وخروج السيارة (بتظهر لما أمر الشغل يبقى مكتمل)
export default function BillingPanel({ orderId }) {
  const { user } = useAuth();
  const inv = useMaybe(`/job-orders/${orderId}/invoice`);
  const rel = useMaybe(`/job-orders/${orderId}/release`);
  const pay = useMaybe(inv.data ? `/invoices/${inv.data.invoiceId}/payments` : null);
  const [err, setErr] = useState('');
  const [fi, setFi] = useState({ discount: 0, taxRate: 0 });
  const [fp, setFp] = useState({ amount: '', paymentMethod: 'Cash', paymentType: 'Deposit' });
  const [fr, setFr] = useState({ receivedByName: '', adminApprovalReason: '' });

  const act = async (fn) => {
    setErr('');
    try { await fn(); inv.reload(); pay.reload(); rel.reload(); } catch (e) { setErr(e.message); }
  };
  const post = (path, body) => act(() => api(path, { method: 'POST', body }));
  const set = (setter, f, k) => (e) => setter({ ...f, [k]: e.target.value });

  if (!inv.done) return null;
  const i = inv.data;
  const r = rel.data;

  return (
    <section className="card">
      <h2>الفاتورة والدفع والخروج</h2>
      <Alert msg={err} />

      {!i ? (
        <form className="grid" onSubmit={(e) => { e.preventDefault(); post(`/job-orders/${orderId}/invoice`, { discount: Number(fi.discount), taxRate: Number(fi.taxRate) }); }}>
          <label>الخصم<input type="number" min="0" value={fi.discount} onChange={set(setFi, fi, 'discount')} /></label>
          <label>الضريبة %<input type="number" min="0" max="100" value={fi.taxRate} onChange={set(setFi, fi, 'taxRate')} /></label>
          <button className="btn">إصدار الفاتورة</button>
        </form>
      ) : (
        <>
          <div className="line"><b>{i.invoiceNumber}</b><Chip v={i.status} /></div>
          <div className="scroll"><table>
            <thead><tr><th>البند</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
            <tbody>{i.items.map((x) => (
              <tr key={x.invoiceItemId}><td>{x.description}</td><td>{x.quantity}</td><td>{x.unitPrice}</td><td>{x.totalPrice}</td></tr>
            ))}</tbody>
          </table></div>
          <div className="sums">
            <span>المجموع: {i.subtotal}</span><span>الخصم: {i.discount}</span><span>الضريبة: {i.tax}</span>
            <b>الإجمالي: {i.totalAmount}</b><span>المدفوع: {i.paidAmount}</span><b>المتبقي: {i.remainingAmount}</b>
          </div>

          <h3>الدفعات</h3>
          {(pay.data || []).map((x) => (
            <div className="line" key={x.paymentId}><span>{x.amount} · {x.paymentMethod} · {x.paymentType}</span><span>{fmt(x.paymentDate)}</span></div>
          ))}
          {i.status !== 'Paid' && (
            <form className="grid" onSubmit={(e) => { e.preventDefault(); post(`/invoices/${i.invoiceId}/payments`, { ...fp, amount: Number(fp.amount) }); setFp({ ...fp, amount: '' }); }}>
              <input type="number" min="0.01" step="0.01" required placeholder="المبلغ" value={fp.amount} onChange={set(setFp, fp, 'amount')} />
              <select style={{ width: '100%' }} value={fp.paymentMethod} onChange={set(setFp, fp, 'paymentMethod')}>
                <option value="Cash">كاش</option><option value="Card">كارت</option><option value="Transfer">تحويل</option>
              </select>
              <select style={{ width: '100%' }} value={fp.paymentType} onChange={set(setFp, fp, 'paymentType')}>
                <option value="Deposit">دفعة أولى</option><option value="Settlement">تسوية</option>
              </select>
              <button className="btn">تسجيل دفعة</button>
            </form>
          )}

          <h3>خروج السيارة</h3>
          {r ? (
            <div className="line"><span>اتسلّمت لـ {r.receivedByName} في {fmt(r.releaseDate)}{r.hasAdminApproval && ` · بموافقة الأدمن: ${r.adminApprovalReason}`}</span></div>
          ) : (
            <form className="grid" onSubmit={(e) => { e.preventDefault(); post(`/job-orders/${orderId}/release`, { receivedByName: fr.receivedByName, adminApprovalReason: fr.adminApprovalReason || null }); }}>
              <input required placeholder="اسم المستلم" value={fr.receivedByName} onChange={set(setFr, fr, 'receivedByName')} />
              {i.status !== 'Paid' && (user.role === 'Admin'
                ? <input required placeholder="سبب الخروج مع وجود متبقي" value={fr.adminApprovalReason} onChange={set(setFr, fr, 'adminApprovalReason')} />
                : <div className="lbl">فيه متبقي: الأدمن بس يقدر يسلّم السيارة.</div>)}
              <button className="btn">تسليم السيارة</button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
