// File: UserModal.tsx

import { useState, useEffect } from 'react';
import { User, UserPayload } from '../types/user';
import PermissionTab from './PermissionTab';
import TenantTab from './TenantTab';

interface Props {
  user: User | null;
  onClose: () => void;
  onSave: (data: UserPayload) => void;
  serverError?: string;
}

interface FormState extends UserPayload {
  oldPassword?: string;
  confirmPassword?: string;
}

const empty: FormState = {
  User_FirstName: '', User_LastName: '', User_Email: '',
  User_Username: '', password: '', oldPassword: '', confirmPassword: '',
};

const FIELDS: { key: keyof UserPayload; label: string; type?: string }[] = [
  { key: 'User_FirstName', label: 'First Name' },
  { key: 'User_LastName',  label: 'Last Name' },
  { key: 'User_Email',     label: 'Email', type: 'email' },
  { key: 'User_Username',  label: 'Username' },
];

type Tab = 'info' | 'permissions' | 'tenants';

export default function UserModal({ user, onClose, onSave, serverError }: Props) {
  const [form, setForm] = useState<FormState>(empty);
  const [formError, setFormError] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('info');

  useEffect(() => {
    setForm(user ? { ...user, password: '', oldPassword: '', confirmPassword: '' } : empty);
    setFormError('');
    setActiveTab('info');
  }, [user]);

  const handle = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (user && form.password) {
      if (!form.oldPassword) {
        setFormError('Please enter your current password.');
        return;
      }
      if (form.password !== form.confirmPassword) {
        setFormError('New password and confirm password do not match.');
        return;
      }
    }

    if (!user && form.password !== form.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    const { confirmPassword, ...payload } = form;
    onSave(payload as UserPayload);
  };

  const isEdit = !!user;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={styles.modalHeader}>
          <span>{isEdit ? 'Edit User' : 'Create User'}</span>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        {/* Tab bar — only in edit mode */}
        {isEdit && (
          <div style={styles.tabBar}>
            {(['info', 'permissions', 'tenants'] as Tab[]).map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                style={{ ...styles.tab, ...(activeTab === tab ? styles.tabActive : {}) }}
              >
                {tab === 'info' ? 'Info' : tab === 'permissions' ? 'Permissions' : 'Tenants To View'}
              </button>
            ))}
          </div>
        )}

        {/* Info tab (also the only content in create mode) */}
        {(!isEdit || activeTab === 'info') && (
          <form onSubmit={submit} style={{ padding: '20px 24px 24px' }} autoComplete="off">
            {/* Hidden dummy inputs to trick browser autofill */}
            <input type="text" style={{ display: 'none' }} autoComplete="username" />
            <input type="password" style={{ display: 'none' }} autoComplete="current-password" />

            <div style={styles.grid}>
              {FIELDS.map(f => (
                <div key={f.key} style={styles.field}>
                  <label style={styles.label}>{f.label}</label>
                  <input
                    name={f.key} type={f.type || 'text'}
                    value={form[f.key] as string}
                    onChange={handle} required
                    autoComplete="off"
                    style={styles.input}
                  />
                </div>
              ))}
            </div>

            <div style={styles.divider} />

            {isEdit ? (
              <>
                <div style={styles.field}>
                  <label style={styles.label}>Current Password</label>
                  <input
                    name="oldPassword" type="password"
                    value={form.oldPassword ?? ''}
                    onChange={handle}
                    autoComplete="new-password"
                    onFocus={e => e.target.removeAttribute('readOnly')}
                    style={styles.input}
                    placeholder="Required only if changing password"
                  />
                </div>
                <div style={styles.grid}>
                  <div style={styles.field}>
                    <label style={styles.label}>New Password</label>
                    <input
                      name="password" type="password"
                      value={form.password ?? ''}
                      onChange={handle}
                      autoComplete="new-password"
                      style={styles.input}
                      placeholder="Leave blank to keep"
                    />
                  </div>
                  <div style={styles.field}>
                    <label style={styles.label}>Confirm New Password</label>
                    <input
                      name="confirmPassword" type="password"
                      value={form.confirmPassword ?? ''}
                      onChange={handle}
                      autoComplete="new-password"
                      style={styles.input}
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div style={styles.grid}>
                <div style={styles.field}>
                  <label style={styles.label}>Password</label>
                  <input
                    name="password" type="password"
                    value={form.password ?? ''}
                    onChange={handle} required
                    autoComplete="new-password"
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Confirm Password</label>
                  <input
                    name="confirmPassword" type="password"
                    value={form.confirmPassword ?? ''}
                    onChange={handle} required
                    autoComplete="new-password"
                    style={styles.input}
                  />
                </div>
              </div>
            )}

            {(formError || serverError) && (
              <div style={styles.error}>{formError || serverError}</div>
            )}

            <div style={styles.actions}>
              <button type="button" onClick={onClose} style={styles.btnCancel}>Cancel</button>
              <button type="submit" style={styles.btnSave}>Save</button>
            </div>
          </form>
        )}

        {/* Permissions tab — edit mode only */}
        {isEdit && activeTab === 'permissions' && (
          <div style={{ padding: '20px 24px 24px', overflowY: 'auto', flex: 1 }}>
            <PermissionTab userId={user!.UserId} />
          </div>
        )}

        {/* Tenants tab — edit mode only */}
        {isEdit && activeTab === 'tenants' && (
          <div style={{ padding: '20px 24px 24px', overflowY: 'auto', flex: 1 }}>
            <TenantTab userId={user!.UserId} />
          </div>
        )}

      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)',
    display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
    paddingTop: 40, zIndex: 100,
    backdropFilter: 'blur(3px)',
  },
  modal: {
    background: '#fff', borderRadius: 18, width: 720, maxWidth: '95vw',
    maxHeight: '90vh', display: 'flex', flexDirection: 'column',
    boxShadow: '0 24px 60px rgba(0,0,0,0.2)', overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 24px',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', fontWeight: 700, fontSize: 16,
  },
  closeBtn: {
    background: 'none', border: 'none', color: '#fff',
    fontSize: 16, cursor: 'pointer', padding: '2px 6px', borderRadius: 6,
  },
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid #f1f5f9',
    padding: '0 24px',
    background: '#fff',
  },
  tab: {
    padding: '10px 16px',
    fontSize: 14,
    fontWeight: 500,
    color: '#94a3b8',
    background: 'none',
    border: 'none',
    borderBottom: '2px solid transparent',
    cursor: 'pointer',
    marginBottom: -1,
    transition: 'color 0.15s',
  },
  tabActive: {
    color: '#667eea',
    borderBottom: '2px solid #667eea',
  },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' },
  divider: { borderTop: '1px solid #f1f5f9', margin: '4px 0 16px' },
  field: { marginBottom: 16 },
  label: {
    display: 'block', marginBottom: 5, fontSize: 12,
    fontWeight: 600, color: '#64748b',
    textTransform: 'uppercase', letterSpacing: '0.05em',
  },
  input: {
    width: '100%', padding: '9px 12px',
    border: '1.5px solid #e2e8f0', borderRadius: 10,
    fontSize: 14, color: '#1e293b', background: '#f8fafc',
    boxSizing: 'border-box', outline: 'none',
  },
  error: {
    background: '#fef2f2', border: '1px solid #fecaca',
    borderRadius: 10, padding: '9px 12px', marginBottom: 12,
    color: '#dc2626', fontSize: 13,
  },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 },
  btnCancel: {
    padding: '9px 20px', border: '1.5px solid #e2e8f0',
    borderRadius: 10, cursor: 'pointer', background: '#fff',
    color: '#64748b', fontWeight: 600, fontSize: 14,
  },
  btnSave: {
    padding: '9px 24px', border: 'none', borderRadius: 10,
    cursor: 'pointer', fontWeight: 600, fontSize: 14, color: '#fff',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    boxShadow: '0 4px 12px rgba(102,126,234,0.35)',
  },
};