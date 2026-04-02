//File: UserPage.tsx

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { User, UserPayload } from '../types/user';
import { getUsers, createUser, updateUser, deleteUser } from '../api/userApi';
import UserTable from '../components/UserTable';
import UserModal from '../components/UserModal';
import Pagination from '../components/Pagination';

type SortCol = 'User_Username' | 'User_FirstName' | 'User_LastName' | 'User_Email';
const PAGE_SIZE = 10;

export default function UserPage({ currentUserId, onAvatarUpdate }: { currentUserId?: number; onAvatarUpdate?: (url: string | null) => void }) {
  const [users, setUsers] = useState<User[]>([]);
  const [editTarget, setEditTarget] = useState<User | null | undefined>(undefined);
  const [modalError, setModalError] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<SortCol | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const load = useCallback(async () => {
    try { setUsers(await getUsers()); }
    catch { setError('Failed to load users.'); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSort = (col: SortCol) => {
    if (sortCol === col) { setSortDir(d => d === 'asc' ? 'desc' : 'asc'); }
    else { setSortCol(col); setSortDir('asc'); }
    setPage(1);
  };

  const handleSave = async (data: UserPayload): Promise<number | void> => {
    try {
      setModalError('');
      if (editTarget) {
        await updateUser(editTarget.UserId, data);
        load();
        return editTarget.UserId;
      } else {
        const result = await createUser(data);
        load();
        return result.UserId;
      }
    } catch (err) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.error ?? 'Failed to save user.' : 'Failed to save user.';
      setModalError(msg);
    }
  };

  const handleDelete = async (id: number) => {
    try { await deleteUser(id); load(); }
    catch { setError('Failed to delete user.'); }
  };

  const q = search.toLowerCase();
  const filtered = q
    ? users.filter(u =>
        String(u.UserId).includes(q) ||
        u.User_Username.toLowerCase().includes(q) ||
        u.User_FirstName.toLowerCase().includes(q) ||
        u.User_LastName.toLowerCase().includes(q) ||
        u.User_Email.toLowerCase().includes(q)
      )
    : users;

  const sorted = sortCol
    ? [...filtered].sort((a, b) => {
        const av = String(a[sortCol] ?? '').toLowerCase();
        const bv = String(b[sortCol] ?? '').toLowerCase();
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      })
    : filtered;

  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div style={styles.page}>
      <div style={styles.toolbar}>
        <div>
          <div style={styles.pageTitle}>Users</div>
          <div style={styles.count}>{filtered.length} of {users.length} users</div>
        </div>
        <div style={styles.toolbarRight}>
          <input
            type="text" placeholder="Search users..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={styles.searchInput}
          />
          <button style={styles.btnCreate} onClick={() => { setModalError(''); setEditTarget(null); }}>
            + Create User
          </button>
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <UserTable
        users={paged} onEdit={u => { setModalError(''); setEditTarget(u); }}
        onDelete={handleDelete} sortCol={sortCol} sortDir={sortDir} onSort={handleSort}
      />

      <Pagination page={page} total={sorted.length} pageSize={PAGE_SIZE} onChange={setPage} />

      {editTarget !== undefined && (
        <UserModal user={editTarget} onClose={() => setEditTarget(undefined)}
          onSave={handleSave} serverError={modalError}
          onAvatarChange={(userId, url) => { if (userId === currentUserId) onAvatarUpdate?.(url); load(); }}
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
  toolbarRight: { display: 'flex', alignItems: 'center', gap: 12 },
  searchInput: {
    padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10,
    fontSize: 14, color: '#334155', background: '#fff', outline: 'none', width: 240,
  },
  btnCreate: {
    padding: '10px 22px', background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer',
    fontWeight: 600, fontSize: 14, boxShadow: '0 4px 12px rgba(102,126,234,0.35)',
  },
  error: {
    background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10,
    padding: '10px 14px', marginBottom: 16, color: '#dc2626', fontSize: 13,
  },
};
