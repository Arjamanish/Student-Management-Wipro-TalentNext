import React, { useEffect, useState } from 'react';
import { formatAdvisorRole, useAuth } from '../../07-context-router/AuthContext.jsx';

export function AccountSettingsPage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setDepartment(user.department || '');
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (savingProfile) return;
    setStatusMessage('');
    setErrorMessage('');
    if (!fullName.trim() || fullName.trim().length < 2 || !department.trim()) {
      setErrorMessage('Enter a valid advisor name and department.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({ fullName: fullName.trim(), department: department.trim() });
      setStatusMessage('Advisor profile updated successfully.');
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Unable to update advisor profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (savingPassword) return;
    setStatusMessage('');
    setErrorMessage('');

    if (!currentPassword || newPassword.length < 8) {
      setErrorMessage('Provide your current password and a new password of at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatusMessage('Advisor password updated successfully.');
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Current password is incorrect or update failed.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <section aria-labelledby="settings-heading">
      <div className="page-header">
        <div>
          <h2 id="settings-heading" className="page-title">Account Settings</h2>
          <p className="page-subtitle">Manage your advisor profile, department assignment, and sign-in credentials.</p>
        </div>
      </div>

      {statusMessage && <div className="status-banner status-success" role="status">{statusMessage}</div>}
      {errorMessage && <div className="status-banner status-error" role="alert">{errorMessage}</div>}

      <div className="two-col-grid">
        <article className="card" style={{ marginBottom: 0 }}>
          <h3 className="card-title" style={{ marginBottom: '0.9rem' }}>Advisor Profile</h3>
          <form onSubmit={handleProfileSave} noValidate>
            <div className="form-group">
              <label htmlFor="settings-email">Institutional Email</label>
              <input id="settings-email" type="email" value={user?.email || ''} disabled />
            </div>
            <div className="form-group">
              <label htmlFor="settings-role">Role Designation</label>
              <input id="settings-role" type="text" value={formatAdvisorRole(user?.role)} disabled />
            </div>
            <div className="form-group">
              <label htmlFor="settings-name">Full Name *</label>
              <input
                id="settings-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="settings-dept">Assigned Department *</label>
              <input
                id="settings-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <h3 className="card-title" style={{ marginBottom: '0.9rem' }}>Update Password</h3>
          <form onSubmit={handlePasswordChange} noValidate>
            <div className="form-group">
              <label htmlFor="settings-cur-pwd">Current Password *</label>
              <input
                id="settings-cur-pwd"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="settings-new-pwd">New Password *</label>
              <span className="form-hint">Minimum 8 characters</span>
              <input
                id="settings-new-pwd"
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="settings-confirm-pwd">Confirm New Password *</label>
              <input
                id="settings-confirm-pwd"
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn" disabled={savingPassword}>
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </article>
      </div>
    </section>
  );
}
