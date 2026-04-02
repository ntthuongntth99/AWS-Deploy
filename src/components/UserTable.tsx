import { User } from '../types/user';

type SortCol = 'User_Username' | 'User_FirstName' | 'User_LastName' | 'User_Email';

interface Props {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: number) => void;
  sortCol: SortCol | null;
  sortDir: 'asc' | 'desc';
  onSort: (col: SortCol) => void;
}

const COLS: { key: SortCol; label: string }[] = [
  { key: 'User_Username',   label: 'Username' },
  { key: 'User_FirstName',  label: 'First Name' },
  { key: 'User_LastName',   label: 'Last Name' },
  { key: 'User_Email',      label: 'Email' },
];

export default function UserTable({ users, onEdit, onDelete, sortCol, sortDir, onSort }: Props) {
  return (
    <div style={styles.wrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={{ ...styles.th, width: 70 }}>#</th>
            <th style={{ ...styles.th, width: 150, cursor: 'pointer', userSelect: 'none' }} onClick={() => onSort('User_Username')}>
              Username {sortCol === 'User_Username' ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
            </th>
            <th style={{ ...styles.th, width: 150, cursor: 'pointer', userSelect: 'none' }} onClick={() => onSort('User_FirstName')}>
              First Name {sortCol === 'User_FirstName' ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
            </th>
            <th style={{ ...styles.th, width: 150, cursor: 'pointer', userSelect: 'none' }} onClick={() => onSort('User_LastName')}>
              Last Name {sortCol === 'User_LastName' ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
            </th>
            <th style={{ ...styles.th, cursor: 'pointer', userSelect: 'none' }} onClick={() => onSort('User_Email')}>
              Email {sortCol === 'User_Email' ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
            </th>
            <th style={{ ...styles.th, width: 100 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && (
            <tr><td colSpan={COLS.length + 2} style={styles.empty}>No users found.</td></tr>
          )}
          {users.map((u, i) => (
            <tr
              key={u.UserId}
              style={{ ...styles.row, background: i % 2 === 0 ? '#fff' : '#f8faff' }}
              onClick={() => onEdit(u)}
              onMouseEnter={e => (e.currentTarget.style.background = '#eef2ff')}
              onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? '#fff' : '#f8faff')}
            >
              <td style={{ ...styles.td, textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {u.avatarUrl
                    ? <img src={u.avatarUrl} alt="" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #e2e8f0' }} />
                    : <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
                      </div>
                  }
                  <span style={{ color: '#94a3b8', fontSize: 13 }}>{i + 1}</span>
                </div>
              </td>
              {COLS.map(c => <td key={c.key} style={styles.td}>{u[c.key]}</td>)}
              <td style={styles.td} onClick={e => e.stopPropagation()}>
                <button
                  style={styles.btnDelete}
                  onClick={() => { if (confirm(`Delete user "${u.User_Username}"?`)) onDelete(u.UserId); }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: { borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 24px rgba(102,126,234,0.10)', border: '1px solid #e8eaf6' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', tableLayout: 'fixed' },
  th: {
    padding: '13px 16px', textAlign: 'left', fontWeight: 600, fontSize: 13,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff', letterSpacing: '0.03em',
  },
  row: { cursor: 'pointer', transition: 'background 0.15s' },
  td: { padding: '12px 16px', fontSize: 14, color: '#334155', borderBottom: '1px solid #f1f5f9' },
  empty: { padding: 32, textAlign: 'center', color: '#94a3b8', fontSize: 14 },
  btnDelete: {
    padding: '5px 12px', border: '1.5px solid #fca5a5', borderRadius: 8,
    color: '#ef4444', background: '#fef2f2', cursor: 'pointer', fontSize: 12, fontWeight: 600,
  },
};
