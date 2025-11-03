
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api.js";
import TextInput from "../components/TextInput.jsx";
export default function Login(){
  const [form, setForm] = useState({ email:"", password:"" });
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const handleChange = (e)=> setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e)=>{
    e.preventDefault(); setLoading(true);
    try{
      const { data } = await api.post("/api/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user?.role || "user");
      nav("/dashboard");
    }catch(err){ alert(err?.response?.data?.message || "Login failed"); } finally{ setLoading(false); }
  };
  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h1 className="text-2xl font-semibold text-slate-800 mb-2">Welcome back</h1>
        <p className="text-slate-600 mb-6">Log in to continue</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
          <TextInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} required />
          <button disabled={loading} className="w-full py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700">{loading?"Signing in...":"Sign In"}</button>
        </form>
        <p className="text-sm text-slate-600 mt-4">No account? <Link to="/register" className="text-blue-600">Register</Link></p>
      </div>
    </div>
  );
}
