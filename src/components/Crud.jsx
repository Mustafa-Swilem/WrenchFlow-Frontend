import { useState } from 'react';
import { api } from '../api.js';
import { Alert, useLoad } from '../ui.jsx';
import Picker from './Picker.jsx';

const show = (v) => (typeof v === 'boolean' ? (v ? 'نعم' : 'لا') : v ?? '-');

// شاشة إدارة عامة (قائمة + بحث + إضافة + تعديل) بتتحدد من src/config.js
export default function Crud({ cfg }) {
  const { data, err, reload } = useLoad(cfg.path);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  const all = Array.isArray(data) ? data : data?.items || [];
  const rows = all.filter((r) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const set = (k) => (v) => setForm({ ...form, [k]: v?.target ? v.target.value : v });
  const fields = cfg.fields.filter((f) => !(editId && f.createOnly));

  const openNew = () => { setForm({}); setEditId(null); setMsg(''); };
  const openEdit = (r) => { setForm({ ...r }); setEditId(r[cfg.idKey]); setMsg(''); };

  const submit = async (e) => {
    e.preventDefault(); setMsg('');
    const body = {};
    for (const f of fields) {
      const v = form[f.key];
      if (v === undefined || v === '' || v === null) continue;
      body[f.key] = f.type === 'number' || f.type === 'picker' ? Number(v) : v;
    }
    try {
      await api(editId ? `${cfg.path}/${editId}` : cfg.path, { method: editId ? 'PUT' : 'POST', body });
      setForm(null); reload();
    } catch (x) { setMsg(x.message); }
  };

  return (
    <>
      <div className="head">
        <h1>{cfg.title}</h1>
        <div className="row">
          <input style={{ width: 200 }} placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" onClick={openNew}>+ جديد</button>
        </div>
      </div>

      {form && (
        <form className="card form" onSubmit={submit}>
          <h2>{editId ? 'تعديل' : 'إضافة'}</h2>
          <div className="grid">
            {fields.map((f) => (
              <label key={f.key}>{f.label}
                {f.type === 'picker' ? (
                  <Picker {...f.picker} value={form[f.key] ?? ''} onChange={set(f.key)} />
                ) : f.type === 'select' ? (
                  <select style={{ width: '100%' }} required={f.required} value={form[f.key] ?? ''} onChange={set(f.key)}>
                    <option value="">اختر</option>
                    {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                ) : (
                  <input type={f.type || 'text'} required={f.required} step="any" value={form[f.key] ?? ''} onChange={set(f.key)} />
                )}
              </label>
            ))}
          </div>
          <Alert msg={msg} />
          <div className="row">
            <button className="btn">حفظ</button>
            <button type="button" className="btn red" onClick={() => setForm(null)}>إلغاء</button>
          </div>
        </form>
      )}

      <Alert msg={err} />
      <section className="card">
        <div className="scroll"><table>
          <thead><tr>{cfg.columns.map(([, l]) => <th key={l}>{l}</th>)}<th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[cfg.idKey]}>
                {cfg.columns.map(([k]) => <td key={k}>{show(r[k])}</td>)}
                <td><button className="btn ghost sm" onClick={() => openEdit(r)}>تعديل</button></td>
              </tr>
            ))}
            {data && !rows.length && <tr><td colSpan={cfg.columns.length + 1} className="lbl">مفيش بيانات</td></tr>}
          </tbody>
        </table></div>
      </section>

      {all[0] && (
        <details className="lbl">
          <summary>شكل البيانات الخام (للتشخيص لو الأعمدة فاضية)</summary>
          <pre dir="ltr" style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(all[0], null, 2)}</pre>
        </details>
      )}
    </>
  );
}
