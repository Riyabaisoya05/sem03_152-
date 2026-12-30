import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, BrainCircuit, CalendarDays, Target, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../services/api";

const Register = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirmPassword) {
      setError("All fields are required.");
      return;
    }
    if (form.name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      toast.success("Welcome to StudentOS! Your account is ready.");
      navigate("/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div>
          <div className="brand" style={{ padding: 0 }}>
            <div className="brand-icon">
              <GraduationCap size={24} />
            </div>
            <div>
              <h2>StudentOS</h2>
              <span>PERSONAL WORKSPACE</span>
            </div>
          </div>

          <h1>Start building calmer, smarter study days.</h1>
          <p>
            Join students who organize subjects, syllabus checklists, deadlines, habits, and
            revision quizzes in one peaceful productivity dashboard.
          </p>

          <div className="auth-features">
            <div className="auth-feature-chip">
              <CalendarDays size={18} color="#1D4ED8" /> Exam Calendar
            </div>
            <div className="auth-feature-chip">
              <BrainCircuit size={18} color="#7C5CD6" /> Smart Revision
            </div>
            <div className="auth-feature-chip">
              <Target size={18} color="#1F7A4D" /> Goal Milestones
            </div>
            <div className="auth-feature-chip">
              <Sparkles size={18} color="#C0568D" /> Quiz Builder
            </div>
          </div>
        </div>

        <p style={{ fontSize: 12.5, color: "var(--text-subtle)", marginTop: 32 }}>
          Your personal academic data stays private and secured with JWT & bcrypt.
        </p>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <h2>Create your account 🌷</h2>
          <p className="auth-sub">Set up your personal StudentOS workspace in seconds.</p>

          {error && <div className="form-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                name="name"
                type="text"
                className="form-control"
                placeholder="e.g. Riya Sharma"
                value={form.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-control"
                placeholder="you@college.edu"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                name="password"
                type="password"
                className="form-control"
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type="password"
                className="form-control"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 8, padding: "12px" }} disabled={submitting}>
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
