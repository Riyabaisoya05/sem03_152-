import { useState } from "react";
import { Mail, GraduationCap, CalendarDays, ShieldCheck, Save, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import api, { getErrorMessage } from "../services/api";
import { getInitials, formatDate } from "../utils/helpers";

const AVATAR_COLORS = ["#FBCFE8", "#DDD6FE", "#BBF7D0", "#FDE68A", "#BFDBFE", "#FED7AA"];

const Profile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    course: user?.course || "",
    semester: user?.semester || "",
    college: user?.college || "",
    bio: user?.bio || "",
    dailyStudyGoal: user?.dailyStudyGoal ?? 6,
    avatarColor: user?.avatarColor || "#FBCFE8",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwdError, setPwdError] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    try {
      setSavingProfile(true);
      const { data } = await api.put("/auth/profile", profileForm);
      updateUser(data.user);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError("");

    if (!pwdForm.currentPassword || !pwdForm.newPassword || !pwdForm.confirmPassword) {
      setPwdError("All password fields are required.");
      return;
    }
    if (pwdForm.newPassword.length < 6) {
      setPwdError("New password must be at least 6 characters.");
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError("New passwords do not match.");
      return;
    }

    try {
      setSavingPwd(true);
      await api.put("/auth/change-password", pwdForm);
      toast.success("Password changed successfully!");
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      setPwdError(getErrorMessage(error));
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Profile & Settings</h1>
          <p>Manage your student profile details, study goals, and account security.</p>
        </div>
      </div>

      <div className="profile-grid">
        {/* Account Card */}
        <div className="panel" style={{ textAlign: "center" }}>
          <div
            className="avatar avatar-lg"
            style={{ background: profileForm.avatarColor, margin: "0 auto 14px" }}
          >
            {getInitials(user?.name)}
          </div>
          <h2 style={{ fontSize: 21, fontWeight: 800 }}>{user?.name}</h2>
          <p style={{ fontSize: 13, color: "var(--text-subtle)", marginTop: 4 }}>{user?.course || "Student"}</p>

          <div style={{ textAlign: "left", marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 12, fontSize: 13 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-muted)" }}>
              <Mail size={16} color="#7C5CD6" /> <span>{user?.email}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-muted)" }}>
              <GraduationCap size={16} color="#C0568D" /> <span>{user?.semester || "Semester 3"}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-muted)" }}>
              <CalendarDays size={16} color="#1F7A4D" /> <span>Joined {formatDate(user?.createdAt)}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-muted)" }}>
              <ShieldCheck size={16} color="#1D4ED8" /> <span>Protected with JWT & bcrypt</span>
            </div>
          </div>
        </div>

        {/* Forms */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Personal Details</h3>
                <p>Update your academic profile and daily study target.</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    className="form-control"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Email (Read-only)</label>
                  <input className="form-control" value={user?.email || ""} disabled style={{ opacity: 0.7 }} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Course / Program</label>
                  <input
                    className="form-control"
                    placeholder="e.g. B.Tech Computer Science"
                    value={profileForm.course}
                    onChange={(e) => setProfileForm((p) => ({ ...p, course: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Semester</label>
                  <input
                    className="form-control"
                    placeholder="e.g. Semester 3"
                    value={profileForm.semester}
                    onChange={(e) => setProfileForm((p) => ({ ...p, semester: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>College / University</label>
                  <input
                    className="form-control"
                    placeholder="Optional"
                    value={profileForm.college}
                    onChange={(e) => setProfileForm((p) => ({ ...p, college: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Daily Study Goal (hours)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="18"
                    className="form-control"
                    value={profileForm.dailyStudyGoal}
                    onChange={(e) => setProfileForm((p) => ({ ...p, dailyStudyGoal: Number(e.target.value) }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Short Bio</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Avatar Color</label>
                <div className="color-picker-row">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`color-swatch ${profileForm.avatarColor === color ? "selected" : ""}`}
                      style={{ background: color }}
                      onClick={() => setProfileForm((p) => ({ ...p, avatarColor: color }))}
                    />
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-sm" disabled={savingProfile}>
                <Save size={15} /> {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Change Password</h3>
                <p>Choose a strong password of at least 6 characters.</p>
              </div>
            </div>

            {pwdError && <div className="form-error">{pwdError}</div>}

            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-secondary btn-sm" disabled={savingPwd}>
                <Lock size={15} /> {savingPwd ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
