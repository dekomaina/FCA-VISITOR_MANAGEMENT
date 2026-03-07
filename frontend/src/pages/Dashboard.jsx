
import { useState } from "react";
import api from "../lib/api.js";
import TextInput from "../components/TextInput.jsx";
import WebcamCapture from "../components/WebcamCapture.jsx";
import VoiceVisitor from "../components/VoiceVisitor.jsx";
export default function Dashboard(){
  const [mode, setMode] = useState('manual'); // 'manual' or 'voice'
  const [form, setForm] = useState({ name:"", idNumber:"", carNumber:"", personToVisit:"", reason:"", phone:"" });
  const [imageData, setImageData] = useState(null);
  const [loading, setLoading] = useState(false);
  const handleChange = (e)=> setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e)=>{
    e.preventDefault();
    if(!imageData){ alert("Please capture a photo before submitting."); return; }
    setLoading(true);
    try{
      const payload = { ...form, image: imageData };
      const { data } = await api.post("/api/visitors", payload);
      alert("Visitor saved! Initiating M-Pesa prompt...");
      await api.post("/api/mpesa/stkpush", { phone: form.phone, amount: 10, visitorId: data._id });
      alert("M-Pesa STK push sent.");
      setForm({ name:"", idNumber:"", carNumber:"", personToVisit:"", reason:"", phone:"" });
      setImageData(null);
    }catch(err){ alert(err?.response?.data?.message || "Could not save visitor"); }
    finally{ setLoading(false); }
  };
  return (
    <div className="max-w-3xl mx-auto mt-6">
      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h1 className="text-2xl font-semibold text-slate-800 mb-2">Register Visitor</h1>
        <p className="text-slate-600 mb-6">Choose registration method.</p>

        <div className="mb-6">
          <button
            onClick={() => setMode('manual')}
            className={`px-4 py-2 rounded-l-xl ${mode === 'manual' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Manual Entry
          </button>
          <button
            onClick={() => setMode('voice')}
            className={`px-4 py-2 rounded-r-xl ${mode === 'voice' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Voice Registration
          </button>
        </div>

        {mode === 'manual' ? (
          <>
            <p className="text-slate-600 mb-6">Fill in details and capture the visitor or car photo.</p>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput label="Full Name" name="name" value={form.name} onChange={handleChange} required />
              <TextInput label="ID Number" name="idNumber" value={form.idNumber} onChange={handleChange} required />
              <TextInput label="Car Number" name="carNumber" value={form.carNumber} onChange={handleChange} />
              <TextInput label="Person to Visit" name="personToVisit" value={form.personToVisit} onChange={handleChange} required />
              <TextInput label="Reason for Visit" name="reason" value={form.reason} onChange={handleChange} />
              <TextInput label="Phone (M-Pesa)" name="phone" value={form.phone} onChange={handleChange} required />
              <div className="md:col-span-2">
                <span className="text-sm text-slate-700 block mb-1">Capture Photo (Webcam only)</span>
                <WebcamCapture onCapture={setImageData} />
              </div>
              <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                <button type="submit" disabled={loading} className="px-6 py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700">{loading?"Saving...":"Save & Send STK"}</button>
              </div>
            </form>
          </>
        ) : (
          <VoiceVisitor />
        )}
      </div>
    </div>
  );
}
