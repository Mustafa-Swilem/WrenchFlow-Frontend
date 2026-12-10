import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

// زي useLoad بس من غير رسالة خطأ: لو الرد 404 يبقى مفيش بيانات (فاتورة أو إذن خروج لسه ما اتعملش)
export function useMaybe(path) {
  const [data, setData] = useState(null);
  const [done, setDone] = useState(false);
  const reload = useCallback(
    () => (path
      ? api(path).then(setData).catch(() => setData(null)).finally(() => setDone(true))
      : Promise.resolve()),
    [path]
  );
  useEffect(() => { reload(); }, [reload]);
  return { data, done, reload };
}
