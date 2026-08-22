import toast from "../utils/toast";
// src/components/RegisterUser.jsx
import { useState } from "react";
import { createUser } from "../api/user";

export default function RegisterUser() {
  const [form, setForm] = useState({ 
    fullName: "", 
    email: "", 
    phone: "", 
    password: "",
    accountType: 0,
    languagePref: 0
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createUser(form);
      toast.success("User registered successfully!");
      setForm({ fullName: "", email: "", phone: "", password: "", accountType: 0, languagePref: 0 });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to register user.");
    }
  };

  return (
    <form className="glass-card" onSubmit={handleSubmit}>
      <h3>Register New User</h3>
      <input type="text" placeholder="Full Name" required
        value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
      <input type="email" placeholder="Email" required
        value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input type="tel" placeholder="Phone" required
        value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <input type="password" placeholder="Password" required
        value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      
      <select value={form.accountType} onChange={(e) => setForm({ ...form, accountType: parseInt(e.target.value) })} style={{ marginBottom: '10px', width: '100%', padding: '10px' }}>
        <option value={0}>Resident</option>
        <option value={1}>Business</option>
        <option value={2}>Admin</option>
      </select>

      <select value={form.languagePref} onChange={(e) => setForm({ ...form, languagePref: parseInt(e.target.value) })} style={{ marginBottom: '15px', width: '100%', padding: '10px' }}>
        <option value={0}>English</option>
        <option value={1}>Amharic</option>
      </select>

      <button type="submit">Register</button>
    </form>
  );
}
