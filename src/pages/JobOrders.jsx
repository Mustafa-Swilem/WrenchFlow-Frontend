import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { AR, Alert, OrdersTable, useLoad } from '../ui.jsx';
import Picker from '../components/Picker.jsx';

export default function JobOrders() {
  const nav = useNavigate();
  const [status, setStatus] = useState('');
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ vehicleId: '', initialComplaint: '' });
  const [err, setErr] = useState('');
  const { data, err: loadErr } = useLoad('/job-orders' + (status ? `?status=${status}` : ''));

  const create = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const o = await api('/job-orders', {
        method: 'POST', body: { vehicleId: Number(f.vehicleId), initialComplaint: f.initialComplaint },
      });
      nav(`/job-orders/${o.jobOrderId}`);
    } catch (x) { setErr(x.message); }
  };

  return (
    <>
      <div className="head">
        <h1>أوامر الشغل</h1>
        <div className="row">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">كل الحالات</option>
            {['Open', 'InProgress', 'Completed', 'Cancelled'].map((s) => <option key={s} value={s}>{AR[s]}</option>)}
          </select>
          <button className="btn" onClick={() => setShow(!show)}>+ أمر جديد</button>
        </div>
      </div>
      {show && (
        <form className="card form" onSubmit={create}>
          <label>السيارة
            <Picker path="/vehicles" idKey="vehicleId" placeholder="السيارة" value={f.vehicleId}
              text={(v) => `${v.plateNumber} · ${v.make ?? ''} ${v.model ?? ''}`}
              onChange={(v) => setF({ ...f, vehicleId: v })} />
          </label>
          <label>الشكوى
            <textarea required rows="3" value={f.initialComplaint} onChange={(e) => setF({ ...f, initialComplaint: e.target.value })} />
          </label>
          <Alert msg={err} />
          <button className="btn">فتح الأمر</button>
        </form>
      )}
      <Alert msg={loadErr} />
      <section className="card"><OrdersTable rows={data || []} /></section>
    </>
  );
}
