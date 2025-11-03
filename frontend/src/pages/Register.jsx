
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api.js";
import TextInput from "../components/TextInput.jsx";
export default function Register(){
  const [form, setForm] = useState({ name:"", email:"", password:"" });
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const handleChange = (e)=> setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e)=>{
    e.preventDefault(); setLoading(true);
    try{ await api.post("/api/auth/register", form); alert("Registered! Please log in."); nav("/login"); }
    catch(err){ alert(err?.response?.data?.message || "Registration failed"); }
    finally{ setLoading(false); }
  };
  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h1 className="text-2xl font-semibold text-slate-800 mb-2">Create an account</h1>
        <p className="text-slate-600 mb-6">Join to start registering visitors</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput label="Full Name" name="name" value={form.name} onChange={handleChange} required />
          <TextInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
          <TextInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} required />
          <button disabled={loading} className="w-full py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700">{loading?"Creating...":"Create Account"}</button>
        </form>
        <p className="text-sm text-slate-600 mt-4">Already have an account? <Link to="/login" className="text-blue-600">Login</Link></p>
      </div>
    </div>
  );
}
