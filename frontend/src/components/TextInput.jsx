
export default function TextInput({ label, type="text", value, onChange, name, placeholder, required }){
  return (
    <label className="block">
      <span className="text-sm text-slate-700">{label}</span>
      <input className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 shadow-soft focus:outline-none focus:ring-2 focus:ring-blue-500"
        type={type} name={name} placeholder={placeholder} value={value} onChange={onChange} required={required} />
    </label>
  );
}
