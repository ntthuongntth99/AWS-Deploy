// File: UserModal.tsx

import { useState, useEffect } from 'react';
import { User, UserPayload } from '../types/user';
import PermissionTab from './PermissionTab';
import TenantTab from './TenantTab';
import { uploadAvatar, deleteAvatar } from '../api/userApi';

interface Props {
  user: User | null;
  onClose: () => void;
  onSave: (data: UserPayload) => Promise<number | void>;
  serverError?: string;
  onAvatarChange?: (userId: number, url: string | null) => void;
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

export default function UserModal({ user, onClose, onSave, serverError, onAvatarChange }: Props) {
  const [form, setForm] = useState<FormState>(empty);
  const [formError, setFormError] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('info');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarRemoved, setAvatarRemoved] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Allowed MIME types and their magic bytes (hex)
  const ALLOWED_TYPES: Record<string, number[][]> = {
    'image/jpeg': [[0xFF, 0xD8, 0xFF]],
    'image/png':  [[0x89, 0x50, 0x4E, 0x47]],
    'image/webp': [[0x52, 0x49, 0x46, 0x46]], // RIFF....WEBP
    'image/gif':  [[0x47, 0x49, 0x46, 0x38]],
  };
  const MAX_SIZE_MB = 2;

  useEffect(() => {
    setForm(user ? { ...user, password: '', oldPassword: '', confirmPassword: '' } : empty);
    setFormError('');
    setActiveTab('info');
    setAvatarPreview(user?.avatarUrl ?? null);
    setAvatarFile(null);
    setAvatarError(null);
    setAvatarRemoved(false);
    setSaveMessage(null);
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // reset input so same file can be re-selected
    if (!file) return;
    setAvatarError(null);

    // 1. MIME type whitelist
    if (!Object.keys(ALLOWED_TYPES).includes(file.type)) {
      setAvatarError('Only JPEG, PNG, WebP or GIF images are allowed.');
      return;
    }

    // 2. File size limit
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setAvatarError(`File size must be under ${MAX_SIZE_MB} MB.`);
      return;
    }

    // 3. Magic bytes verification (read first 8 bytes)
    const reader = new FileReader();
    reader.onload = (ev) => {
      const buf = new Uint8Array(ev.target?.result as ArrayBuffer);
      const magic = ALLOWED_TYPES[file.type];
      const valid = magic.some(sig => sig.every((byte, i) => buf[i] === byte));

      // Extra check for WebP: bytes 8-11 must be "WEBP"
      const isWebp = file.type === 'image/webp'
        ? buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
        : true;

      if (!valid || !isWebp) {
        setAvatarError('File content does not match its extension. Upload rejected.');
        return;
      }

      // 4. Sanitize filename — strip path traversal chars
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      if (safeName !== file.name) {
        // Reconstruct file with sanitized name
        const sanitized = new File([file], safeName, { type: file.type });
        setAvatarFile(sanitized);
      } else {
        setAvatarFile(file);
      }
      setAvatarPreview(URL.createObjectURL(file));
    };
    reader.readAsArrayBuffer(file.slice(0, 12));
  };

  const handle = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaveMessage(null);

    if (user && form.password) {
      if (!form.oldPassword) { setFormError('Please enter your current password.'); return; }
      if (form.password !== form.confirmPassword) { setFormError('New password and confirm password do not match.'); return; }
    }
    if (!user && form.password !== form.confirmPassword) { setFormError('Passwords do not match.'); return; }

    const { confirmPassword, ...payload } = form;
    const savedId = await onSave(payload as UserPayload);

    // If onSave threw (returned undefined on create), error is shown via serverError prop
    const userId = user?.UserId ?? (savedId as number | undefined);
    if (!userId) return;

    // Upload or delete avatar
    let avatarMsg = '';
    try {
      if (avatarFile) {
        const result = await uploadAvatar(userId, avatarFile);
        setAvatarPreview(result.avatarUrl);
        setAvatarFile(null);
        onAvatarChange?.(userId, result.avatarUrl);
        avatarMsg = ' Avatar updated.';
      } else if (avatarRemoved) {
        await deleteAvatar(userId).catch(() => {});
        setAvatarRemoved(false);
        onAvatarChange?.(userId, null);
        avatarMsg = ' Avatar removed.';
      }
    } catch {
      avatarMsg = ' (Avatar upload failed.)';
    }

    setSaveMessage({ type: 'success', text: `Saved successfully.${avatarMsg}` });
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

            <div style={styles.formLayout}>
              {/* Avatar panel */}
              <div style={styles.avatarPanel}>
                <div style={styles.avatarWrap}>
                  {avatarPreview
                    ? <img src={avatarPreview} alt="avatar" style={styles.avatarImg} />
                    : <div style={styles.avatarPlaceholder}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5">
                          <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                        </svg>
                      </div>
                  }
                </div>
                <label style={styles.avatarBtn}>
                  {avatarFile ? 'Change Photo' : 'Upload Photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" style={{ display: 'none' }} onChange={handleAvatarChange} />
                </label>
                {avatarFile && (
                  <button type="button" style={styles.avatarRemove}
                    onClick={() => { setAvatarPreview(null); setAvatarFile(null); setAvatarError(null); setAvatarRemoved(true); }}>
                    Remove
                  </button>
                )}
                {avatarError && <div style={styles.avatarErr}>{avatarError}</div>}
                <div style={styles.avatarHint}>JPEG, PNG, WebP, GIF · max 2 MB</div>
              </div>

              {/* Fields panel */}
              <div style={{ flex: 1 }}>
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
                        <input name="password" type="password" value={form.password ?? ''}
                          onChange={handle} autoComplete="new-password" style={styles.input}
                          placeholder="Leave blank to keep" />
                      </div>
                      <div style={styles.field}>
                        <label style={styles.label}>Confirm New Password</label>
                        <input name="confirmPassword" type="password" value={form.confirmPassword ?? ''}
                          onChange={handle} autoComplete="new-password" style={styles.input}
                          placeholder="Repeat new password" />
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={styles.grid}>
                    <div style={styles.field}>
                      <label style={styles.label}>Password</label>
                      <input name="password" type="password" value={form.password ?? ''}
                        onChange={handle} required autoComplete="new-password" style={styles.input} />
                    </div>
                    <div style={styles.field}>
                      <label style={styles.label}>Confirm Password</label>
                      <input name="confirmPassword" type="password" value={form.confirmPassword ?? ''}
                        onChange={handle} required autoComplete="new-password" style={styles.input} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {(formError || serverError) && (
              <div style={styles.error}>{formError || serverError}</div>
            )}

            {saveMessage && (
              <div style={saveMessage.type === 'success' ? styles.success : styles.error}>
                {saveMessage.text}
              </div>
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
    background: '#fff', borderRadius: 18, width: 900, maxWidth: '95vw',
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
  formLayout: { display: 'flex', gap: 24, alignItems: 'flex-start' },
  avatarPanel: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
    width: 130, flexShrink: 0,
  },
  avatarWrap: {
    width: 110, height: 110, borderRadius: '50%',
    border: '2px solid #e2e8f0', overflow: 'hidden',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#f8fafc',
  },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  avatarPlaceholder: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' },
  avatarBtn: {
    padding: '6px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8,
    fontSize: 12, fontWeight: 600, color: '#64748b', background: '#fff',
    cursor: 'pointer', textAlign: 'center' as const,
  },
  avatarRemove: {
    padding: '4px 12px', border: '1.5px solid #fca5a5', borderRadius: 8,
    fontSize: 12, fontWeight: 600, color: '#ef4444', background: '#fef2f2',
    cursor: 'pointer',
  },
  avatarErr: {
    fontSize: 11, color: '#dc2626', textAlign: 'center' as const,
    background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6,
    padding: '4px 8px', marginTop: 2,
  },
  avatarHint: { fontSize: 11, color: '#94a3b8', textAlign: 'center' as const, marginTop: 2 },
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
  success: {
    background: '#f0fdf4', border: '1px solid #bbf7d0',
    borderRadius: 10, padding: '9px 12px', marginBottom: 12,
    color: '#16a34a', fontSize: 13,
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