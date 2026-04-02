import { User } from '../types/user';

interface Props {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: number) => void;
}

const COLS: { key: keyof User; label: string }[] = [
  { key: 'UserId', label: 'ID' },
  { key: 'User_Username', label: 'Username' },
  { key: 'User_FirstName', label: 'First Name' },
  { key: 'User_LastName', label: 'Last Name' },
  { key: 'User_Email', label: 'Email' },
];

export default function UserTable({ users, onEdit, onDelete }: Props) {
  return (
    <div style={styles.wrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            {COLS.map(c => <th key={c.key} style={styles.th}>{c.label}</th>)}
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && (
            <tr><td colSpan={COLS.length + 1} style={styles.empty}>No users found.</td></tr>
          )}
          {users.map((u, i) => (
            <tr
              key={u.UserId}
              style={{ ...styles.row, background: i % 2 === 0 ? '#fff' : '#f8faff' }}
              onClick={() => onEdit(u)}
              onMouseEnter={e => (e.currentTarget.style.background = '#eef2ff')}
              onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? '#fff' : '#f8faff')}
            >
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
  wrap: {
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow: '0 4px 24px rgba(102,126,234,0.10)',
    border: '1px solid #e8eaf6',
  },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff' },
  th: {
    padding: '13px 16px', textAlign: 'left', fontWeight: 600, fontSize: 13,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff', letterSpacing: '0.03em',
  },
  row: { cursor: 'pointer', transition: 'background 0.15s' },
  td: { padding: '12px 16px', fontSize: 14, color: '#334155', borderBottom: '1px solid #f1f5f9' },
  empty: { padding: 32, textAlign: 'center', color: '#94a3b8', fontSize: 14 },
  btnDelete: {
    padding: '5px 12px',
    border: '1.5px solid #fca5a5',
    borderRadius: 8,
    color: '#ef4444',
    background: '#fef2f2',
    cursor: 'pointer',
    fontSize: 12,
    fontWeight: 600,
  },
};
