import { useState } from 'react';
import { api } from '../api.js';
import { Alert, Chip, useLoad } from '../ui.jsx';
import Picker from './Picker.jsx';

// إسناد الفنيين وصرف قطع الغيار على عطل موافَق عليه
export default function FaultExtras({ fault, onChange }) {
  const id = fault.jobOrderFaultId;
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState('');
  const [a, setA] = useState({ assignedUserId: '', taskType: '' });
  const [p, setP] = useState({ sparePartId: '', quantity: 1 });
  const as = useLoad(open ? `/faults/${id}/assignments` : null);
  const ps = useLoad(open ? `/faults/${id}/parts` : null);

  const send = async (path, body, method = 'POST') => {
    setErr('');
    try { await api(path, { method, body }); as.reload(); ps.reload(); onChange(); return true; }
    catch (e) { setErr(e.message); return false; }
  };

  if (fault.approvalStatus !== 'Approved' || fault.status === 'Cancelled') return null;

  return (
    <div>
      <button className="btn ghost sm" onClick={() => setOpen(!open)}>{open ? 'إخفاء' : 'الفنيين والقطع'}</button>
      {open && (
        <div className="sub">
          <Alert msg={err} />
          <h3>الفنيين</h3>
          {(as.data || []).map((x) => (
            <div className="line" key={x.assignmentId}>
              <span>{x.assignedUserName} · {x.taskType}</span>
              <span><Chip v={x.status} />
                {x.status === 'InProgress' && <button className="btn red sm" onClick={() => send(`/assignments/${x.assignmentId}/cancel`)}>إلغاء</button>}
              </span>
            </div>
          ))}
          <form className="grid" onSubmit={async (e) => {
            e.preventDefault();
            if (await send(`/faults/${id}/assignments`, { assignedUserId: Number(a.assignedUserId), taskType: a.taskType }))
              setA({ assignedUserId: '', taskType: '' });
          }}>
            <Picker path="/users" idKey="userId" placeholder="الفني" value={a.assignedUserId}
              filter={(u) => { const r = u.role ?? u.roleName; return !r || r === 'Technician'; }}
              text={(u) => u.username ?? `${u.firstName ?? ''} ${u.lastName ?? ''}`}
              onChange={(v) => setA({ ...a, assignedUserId: v })} />
            <input required placeholder="نوع المهمة" value={a.taskType} onChange={(e) => setA({ ...a, taskType: e.target.value })} />
            <button className="btn sm">إسناد</button>
          </form>

          <h3>قطع الغيار</h3>
          {(ps.data || []).map((x) => (
            <div className="line" key={x.faultPartId}>
              <span>{x.partName} × {x.quantity} = {x.totalPrice} (ضمان {x.warrantyMonths} شهر)</span>
              {fault.status === 'InProgress' && <button className="btn red sm" onClick={() => send(`/fault-parts/${x.faultPartId}`, undefined, 'DELETE')}>حذف</button>}
            </div>
          ))}
          {fault.status === 'InProgress' && (
            <form className="grid" onSubmit={async (e) => {
              e.preventDefault();
              if (await send(`/faults/${id}/parts`, { sparePartId: Number(p.sparePartId), quantity: Number(p.quantity) }))
                setP({ sparePartId: '', quantity: 1 });
            }}>
              <Picker path="/spare-parts" idKey="sparePartId" placeholder="القطعة" value={p.sparePartId}
                text={(s) => `${s.partName} (متاح ${s.quantityInStock})`}
                onChange={(v) => setP({ ...p, sparePartId: v })} />
              <input type="number" min="1" required placeholder="الكمية" value={p.quantity} onChange={(e) => setP({ ...p, quantity: e.target.value })} />
              <button className="btn sm">صرف</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
