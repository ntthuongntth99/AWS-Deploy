//File: UserPage.tsx

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { User, UserPayload } from '../types/user';
import { getUsers, createUser, updateUser, deleteUser } from '../api/userApi';
import UserTable from '../components/UserTable';
import UserModal from '../components/UserModal';
import Pagination from '../components/Pagination';

const PAGE_SIZE = 10;

export default function UserPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [editTarget, setEditTarget] = useState<User | null | undefined>(undefined);
  const [modalError, setModalError] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch {
      setError('Failed to load users.');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data: UserPayload) => {
    try {
      setModalError('');
      if (editTarget) {
        await updateUser(editTarget.UserId, data);
      } else {
        await createUser(data);
      }
      setEditTarget(undefined);
      load();
    } catch (err) {
      // Show BE error message inside modal instead of closing it
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error ?? 'Failed to save user.'
        : 'Failed to save user.';
      setModalError(msg);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteUser(id);
      load();
    } catch {
      setError('Failed to delete user.');
    }
  };

  const paged = users.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div style={styles.page}>
      <div style={styles.toolbar}>
        <div>
          <div style={styles.pageTitle}>Users</div>
          <div style={styles.count}>{users.length} total users</div>
        </div>
        <button style={styles.btnCreate} onClick={() => { setModalError(''); setEditTarget(null); }}>
          + Create User
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <UserTable users={paged} onEdit={u => { setModalError(''); setEditTarget(u); }} onDelete={handleDelete} />

      <Pagination page={page} total={users.length} pageSize={PAGE_SIZE} onChange={setPage} />

      {editTarget !== undefined && (
        <UserModal
          user={editTarget}
          onClose={() => setEditTarget(undefined)}
          onSave={handleSave}
          serverError={modalError}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: '28px 32px', maxWidth: 1100, margin: '0 auto', fontFamily: "'Segoe UI', sans-serif" },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  pageTitle: { fontSize: 22, fontWeight: 700, color: '#1e293b' },
  count: { fontSize: 13, color: '#94a3b8', marginTop: 2 },
  btnCreate: {
    padding: '10px 22px',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', border: 'none', borderRadius: 10,
    cursor: 'pointer', fontWeight: 600, fontSize: 14,
    boxShadow: '0 4px 12px rgba(102,126,234,0.35)',
  },
  error: {
    background: '#fef2f2', border: '1px solid #fecaca',
    borderRadius: 10, padding: '10px 14px', marginBottom: 16,
    color: '#dc2626', fontSize: 13,
  },
};
