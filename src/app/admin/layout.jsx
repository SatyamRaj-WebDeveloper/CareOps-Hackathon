import Sidebar from "../../../Components/Sidebar.jsx";

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-slate-50">

      <Sidebar />

      <main className="flex-1 h-screen overflow-y-auto">
        {children}
      </main>
    </div>
  );
}