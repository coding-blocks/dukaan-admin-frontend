import React, { useEffect, useState } from "react";
import Head from "../../components/head";
import Layout from "../../components/layout";
import CheckLogin from "../../components/CheckLogin";
import userController from "../../controllers/users";

const MIN_PASSWORD_LENGTH = 6;

const emptyForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: ""
};

const ProfileRow = ({ label, value }) => (
  <p className="mb-2">
    <strong>{label}:</strong> {value || "—"}
  </p>
);

const ProfileContent = () => {
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    userController
      .getMyProfile()
      .then(response => setProfile(response.data))
      .catch(err => {
        setProfileError(
          (err.response && err.response.data && err.response.data.error) ||
            "Could not load your profile."
        );
      });
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (form.newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("The two new passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await userController.changeMyPassword(form);
      setMessage(response.data.message || "Password updated successfully.");
      setForm(emptyForm);
      setProfile({ ...profile, has_password: true });
    } catch (err) {
      setError(
        (err.response && err.response.data && err.response.data.error) ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const passwordsMismatch =
    form.confirmPassword.length > 0 && form.newPassword !== form.confirmPassword;

  return (
        <div className="admin-auth-container" style={{ flexWrap: "wrap", gap: "2rem", alignItems: "flex-start" }}>
          <div className="admin-auth-card">
            <h2>My Profile</h2>
            {profileError && <div className="error-message">{profileError}</div>}
            {!profile && !profileError && <p>Loading...</p>}
            {profile && (
              <div>
                <ProfileRow
                  label="Name"
                  value={`${profile.firstname || ""} ${profile.lastname || ""}`.trim()}
                />
                <ProfileRow label="Username" value={profile.username} />
                <ProfileRow label="Email" value={profile.email} />
                <ProfileRow label="Mobile" value={profile.mobile_number} />
                <ProfileRow label="Role" value={profile.role} />
              </div>
            )}
          </div>

          {profile && (
            <div className="admin-auth-card">
              <h2>{profile.has_password ? "Change Password" : "Set Password"}</h2>
              {error && <div className="error-message">{error}</div>}
              {message && <div className="success-message">{message}</div>}

              <form onSubmit={handleSubmit}>
                {profile.has_password && (
                  <div className="form-group">
                    <input
                      type="password"
                      name="currentPassword"
                      placeholder="Current Password"
                      autoComplete="current-password"
                      value={form.currentPassword}
                      onChange={handleChange}
                      required
                      disabled={submitting}
                    />
                  </div>
                )}
                <div className="form-group">
                  <input
                    type="password"
                    name="newPassword"
                    placeholder="New Password"
                    autoComplete="new-password"
                    value={form.newPassword}
                    onChange={handleChange}
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    disabled={submitting}
                  />
                </div>
                <div className="form-group">
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm New Password"
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    disabled={submitting}
                  />
                  {passwordsMismatch && (
                    <small style={{ color: "#c53030" }}>Passwords do not match</small>
                  )}
                </div>
                <button type="submit" disabled={submitting || passwordsMismatch}>
                  {submitting ? "Updating..." : "Update Password"}
                </button>
              </form>
            </div>
          )}
        </div>
  );
};

const Profile = () => (
  <div>
    <Head title={"My Profile | Dukaan"} />
    <Layout />
    <CheckLogin>
      <ProfileContent />
    </CheckLogin>
  </div>
);

export default Profile;
