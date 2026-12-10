import { useState } from 'react';
import { api } from '../api.js';
import { Alert, Chip, fmt, useLoad } from '../ui.jsx';

export default function MyTasks() {
  const [s, setS] = useState('InProgress');
  const [err, setErr] = useState('');
  const { data, err: loadErr, reload } = useLoad('/my-assignments' + (s ? `?status=${s}` : ''));

  const done = async (id) => {
    setErr('');
    try { await api(`/assignments/${id}/complete`, { method: 'POST' }); reload(); } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <div className="head">
        <h1>مهامي</h1>
        <select value={s} onChange={(e) => setS(e.target.value)}>
          <option value="InProgress">شغّالة</option><option value="Completed">خلصت</option>
          <option value="Cancelled">ملغية</option><option value="">الكل</option>
        </select>
      </div>
      <Alert msg={err || loadErr} />
      {(data || []).map((t) => (
        <div className="card fault" key={t.assignmentId} style={{ borderTop: 0 }}>
          <div>
            <div style={{ fontWeight: 700 }}>{t.taskType} · {t.plateNumber}</div>
            <div className="lbl">{t.faultDescription} · {fmt(t.assignedDate)}</div>
            <div style={{ marginTop: 6 }}><Chip v={t.status} /></div>
          </div>
          {t.status === 'InProgress' && <button className="btn" onClick={() => done(t.assignmentId)}>خلّصت المهمة</button>}
        </div>
      ))}
      {data && !data.length && <div className="card lbl">مفيش مهام</div>}
    </>
  );
}
