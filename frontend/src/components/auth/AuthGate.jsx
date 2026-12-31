import { useEffect, useState } from "react";
import { CalendarClock, Gamepad2, MessageCircle, Users } from "lucide-react";
import { authApi } from "../../api/auth";
import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";

const FEATURES = [
  [Users, "Bond with players who share your games"],
  [CalendarClock, "Host live lobbies and upcoming events"],
  [MessageCircle, "Chat and call your squad"],
];

// Renders the app only for a logged-in user; otherwise the login / sign-up form.
export default function AuthGate({ children }) {
  const [status, setStatus] = useState("checking"); // checking | in | out
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    authApi.me().then(() => setStatus("in")).catch(() => setStatus("out"));
    const onLogout = () => setStatus("out");
    window.addEventListener("logged-out", onLogout);
    return () => window.removeEventListener("logged-out", onLogout);
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await (isSignup ? authApi.signup(form) : authApi.login(form));
      setForm({ name: "", email: "", password: "" });
      setStatus("in");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (status === "in") return children;
  if (status === "checking") return <p className="p-8 text-center text-sm text-ink/40">Loading...</p>;

  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), required: true });

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="fold-gradient hidden flex-col justify-center gap-8 p-12 text-white lg:flex">
        <div>
          <Gamepad2 size={48} />
          <h1 className="mt-4 text-5xl font-bold">InGames</h1>
          <p className="mt-2 text-lg">Find your squad. Play together.</p>
        </div>
        <ul className="flex flex-col gap-4">
          {FEATURES.map(([Icon, label]) => (
            <li key={label} className="flex items-center gap-3">
              <span className="clip-fold bg-white/15 p-3"><Icon size={20} /></span> {label}
            </li>
          ))}
        </ul>
      </section>
      <div className="flex items-center justify-center p-4">
      <Card className="auth-card w-full max-w-sm p-8">
        <Gamepad2 size={32} className="text-brand-500 lg:hidden" />
        <h2 className="text-2xl font-bold">{isSignup ? "Join InGames" : "Welcome back"}</h2>
        <p className="mt-1 text-sm text-ink/50">{isSignup ? "Create your player profile" : "Log in to continue"}</p>
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
          {isSignup && <Input label="Name" autoComplete="name" {...field("name")} />}
          <Input label="Email" type="email" autoComplete="email" {...field("email")} />
          <Input label="Password" type="password" minLength={8} autoComplete={isSignup ? "new-password" : "current-password"} {...field("password")} type={showPassword ? "text" : "password"} />
          <label className="flex items-center gap-2 text-xs text-ink/60">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} /> Show password
          </label>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button type="submit" disabled={busy}>{isSignup ? "Create account" : "Log in"}</Button>
        </form>
        <button type="button" onClick={() => { setIsSignup((v) => !v); setError(""); }} className="mt-4 text-sm text-brand-500 hover:underline">
          {isSignup ? "I already have an account" : "Create a new account"}
        </button>
      </Card>
      </div>
    </div>
  );
}
