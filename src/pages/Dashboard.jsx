import { useAuth } from "../auth.jsx";
import { Alert, OrdersTable, useLoad } from "../ui.jsx";

const Stat = ({ l, v, color }) => (
  <div className="card">
    <div className="lbl">{l}</div>
    <div className="num" style={{ color }}>
      {v}
    </div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const staff = user.role !== "Technician";
  const { data, err } = useLoad(staff ? "/job-orders" : null);
  const list = data || [];
  const n = (s) => list.filter((o) => o.status === s).length;

  return (
    <>
      <h1>
        أهلاً {user.name} <span className="lbl">(رقم المستخدم {user.id})</span>
      </h1>
      <Alert msg={err} />
      {!staff && (
        <div className="card">روح لـ "مهامي" من القائمة عشان تشوف شغلك.</div>
      )}
      {staff && (
        <>
          <div className="cards">
            <Stat l="أوامر مفتوحة" v={n("Open")} />
            <Stat l="قيد التنفيذ" v={n("InProgress")} color="#F5B544" />
            <Stat l="مكتملة" v={n("Completed")} color="#4ADE9A" />
            <Stat l="ملغية" v={n("Cancelled")} color="#FF8A9B" />
          </div>
          <section className="card">
            <h2>آخر أوامر الشغل</h2>
            <OrdersTable rows={list.slice(0, 6)} />
          </section>
        </>
      )}
    </>
  );
}
