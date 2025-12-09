// src/components/auth/Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useApp from "../hooks/useApp"; // teri file me yahi path hai to adjust mat karna

export default function Login({ onClose }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const app = useApp();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    // 1) basic empty check
    if (!form.email || !form.password) {
      alert("You don't have an account, please signup first.");
      // yahan tu direct signup page/modal bhi khol sakta hai
      // navigate("/signup");
      return;
    }

    // 2) basic fake login (backend nahi hai)
    app.login({
      name: form.email.split("@")[0] || "Guest",
      email: form.email,
      phone: app.user?.phone || "",
    });

    alert("Login successful!");
    onClose?.();
    // optional: agar tu last restaurant pe le jana chahta hai to yahan navigate kar
    // if (location.state?.redirectTo) navigate(location.state.redirectTo);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
      <div className="bg-slate-900 p-8 rounded-3xl max-w-md w-full">
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            Login
          </h2>

          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            className="w-full p-4 bg-slate-800 rounded-2xl border border-slate-600 focus:border-emerald-400"
          />

          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            className="w-full p-4 bg-slate-800 rounded-2xl border border-slate-600 focus:border-emerald-400"
          />

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-bold text-lg rounded-2xl shadow-xl"
          >
            Login
          </button>

          <p className="text-center mt-4 text-sm text-slate-400">
            Don't have an account? Please signup first.
          </p>
        </form>
      </div>
    </div>
  );
}
