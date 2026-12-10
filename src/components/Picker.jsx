import { useLoad } from '../ui.jsx';

// قائمة اختيار بتتحمّل من الـ API. لو القائمة ما اتحمّلتش بيرجع لخانة رقم عادية
export default function Picker({ path, idKey, text, filter, value, onChange, placeholder = 'اختر' }) {
  const { data } = useLoad(path);
  const ok = Array.isArray(data) && (!data.length || data[0][idKey] !== undefined);

  if (!ok)
    return <input type="number" min="1" required placeholder={`رقم (${placeholder})`} value={value}
      onChange={(e) => onChange(e.target.value)} />;

  return (
    <select required style={{ width: '100%' }} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {data.filter(filter || (() => true)).map((o) => (
        <option key={o[idKey]} value={o[idKey]}>{text(o)}</option>
      ))}
    </select>
  );
}
