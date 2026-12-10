import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { Alert, Chip, fmt, useLoad } from '../ui.jsx';
import FaultExtras from '../components/FaultExtras.jsx';
import BillingPanel from '../components/BillingPanel.jsx';
import Picker from '../components/Picker.jsx';

const NEXT = { Open: ['InProgress', 'Cancelled'], InProgress: ['Completed', 'Cancelled'], Completed: [], Cancelled: [] };
const BTN = { InProgress: 'بدء الشغل', Completed: 'إتمام الأمر', Cancelled: 'إلغاء الأمر' };
const EMPTY = { faultDescription: '', severity: 'Medium', requiredSpecializationId: '', laborCost: '' };

export default function JobOrderDetail() {
  const { id } = useParams();
  const order = useLoad(`/job-orders/${id}`);
  const faults = useLoad(`/job-orders/${id}/faults`);
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState('');
  const o = order.data;

  // بينفّذ أي عملية وبعدها يحدّث الشاشة
  const run = async (fn) => {
    setErr('');
    try { await fn(); order.reload(); faults.reload(); } catch (e) { setErr(e.message); }
  };
  const post = (path, body) => run(() => api(path, { method: 'POST', body }));

  const addFault = (e) => {
    e.preventDefault();
    run(async () => {
      await api(`/job-orders/${id}/faults`, {
        method: 'POST',
        body: { ...f, requiredSpecializationId: Number(f.requiredSpecializationId), laborCost: Number(f.laborCost) },
      });
      setF(EMPTY);
    });
  };

  if (!o) return order.err ? <Alert msg={order.err} /> : <div className="lbl">جاري التحميل...</div>;
  const active = o.status === 'Open' || o.status === 'InProgress';

  return (
    <>
      <div className="head">
        <div>
          <h1>أمر شغل #{o.jobOrderId} <Chip v={o.status} /></h1>
          <div className="lbl">{o.plateNumber} · {o.vehicleDescription} · {o.customerName} · {fmt(o.createdDate)}</div>
        </div>
        <div className="row">
          {NEXT[o.status].map((s) => (
            <button key={s} className={s === 'Cancelled' ? 'btn red' : 'btn'}
              onClick={() => post(`/job-orders/${id}/status`, { status: s })}>{BTN[s]}</button>
          ))}
        </div>
      </div>
      <div className="card"><div className="lbl">الشكوى الأولية</div>{o.initialComplaint}</div>
      <Alert msg={err} />

      <section className="card">
        <h2>الأعطال</h2>
        {(faults.data || []).map((x) => (
          <div className="fault" key={x.jobOrderFaultId}>
            <div>
              <div style={{ fontWeight: 600 }}>{x.faultDescription}</div>
              <div className="lbl">{x.requiredSpecializationName} · عمالة {x.laborCost}</div>
              <div style={{ marginTop: 6 }}><Chip v={x.severity} /><Chip v={x.approvalStatus} /><Chip v={x.status} /></div>
            </div>
            <div className="row">
              {x.approvalStatus === 'Pending' && x.status !== 'Cancelled' && (
                <>
                  <button className="btn ghost" onClick={() => post(`/faults/${x.jobOrderFaultId}/decision`, { decision: 'Approved' })}>موافقة</button>
                  <button className="btn red" onClick={() => post(`/faults/${x.jobOrderFaultId}/decision`, { decision: 'Rejected' })}>رفض</button>
                </>
              )}
              {(x.status === 'Pending' || x.status === 'InProgress') && x.approvalStatus !== 'Rejected' && (
                <button className="btn red" onClick={() => post(`/faults/${x.jobOrderFaultId}/status`, { status: 'Cancelled' })}>إلغاء</button>
              )}
            </div>
          <div style={{ flexBasis: '100%' }}><FaultExtras fault={x} onChange={() => { order.reload(); faults.reload(); }} /></div>
          </div>
        ))}
        {faults.data && !faults.data.length && <div className="lbl">مفيش أعطال لسه</div>}
      </section>

      {active && (
        <form className="card form" onSubmit={addFault}>
          <h2>إضافة عطل</h2>
          <label>الوصف
            <textarea required rows="2" value={f.faultDescription} onChange={(e) => setF({ ...f, faultDescription: e.target.value })} />
          </label>
          <div className="grid">
            <label>الخطورة
              <select style={{ width: '100%' }} value={f.severity} onChange={(e) => setF({ ...f, severity: e.target.value })}>
                <option value="Low">بسيطة</option><option value="Medium">متوسطة</option><option value="Critical">حرجة</option>
              </select>
            </label>
            <label>التخصص المطلوب
              <Picker path="/specializations" idKey="specializationId" placeholder="التخصص" value={f.requiredSpecializationId}
                text={(s) => s.specializationName} onChange={(v) => setF({ ...f, requiredSpecializationId: v })} />
            </label>
            <label>تكلفة العمالة
              <input type="number" min="0" required value={f.laborCost} onChange={(e) => setF({ ...f, laborCost: e.target.value })} />
            </label>
          </div>
          <button className="btn">إضافة العطل</button>
        </form>
      )}
      {o.status === 'Completed' && <BillingPanel orderId={o.jobOrderId} />}
    </>
  );
}
