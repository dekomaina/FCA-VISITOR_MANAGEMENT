
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMemo } from "react";
export default function Navbar(){
  const nav = useNavigate();
  const location = useLocation();
  const isAuthed = !!localStorage.getItem("token");
  const links = useMemo(()=>{
    if(!isAuthed) return [{to:"/login",label:"Login"}, {to:"/register",label:"Register"}];
    return [{to:"/dashboard",label:"Dashboard"},{to:"/admin",label:"Admin"}];
  }, [isAuthed]);
  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("role"); nav("/login"); };
  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-semibold text-slate-800">Visitor<span className="text-blue-600">Pro</span></Link>
        <div className="flex items-center gap-4">
          {links.map(l=>(
            <Link key={l.to} to={l.to} className={`px-3 py-1.5 rounded-lg hover:bg-blue-50 ${location.pathname===l.to?"text-blue-600 font-medium":"text-slate-700"}`}>{l.label}</Link>
          ))}
          {isAuthed && <button onClick={logout} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-soft">Logout</button>}
        </div>
      </div>
    </nav>
  );
}
