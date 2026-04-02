import { AuthUser } from '../auth';

interface Props {
  user: AuthUser;
  onLogout: () => void;
}

export default function Header({ user, onLogout }: Props) {
  const initials = `${user.User_FirstName[0]}${user.User_LastName[0]}`.toUpperCase();

  return (
    <header style={styles.header}>
      <div style={styles.brand}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 8 }}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        User Management
      </div>
      <div style={styles.userInfo}>
        <div style={styles.avatar}>
          {user.avatarUrl
            ? <img src={user.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            : initials
          }
        </div>
        <span style={styles.name}>{user.User_FirstName} {user.User_LastName}</span>
        <button onClick={onLogout} style={styles.btnLogout}>Logout</button>
      </div>
    </header>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 28px', height: 60,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    boxShadow: '0 2px 12px rgba(102,126,234,0.35)',
  },
  brand: { fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center' },
  userInfo: { display: 'flex', alignItems: 'center', gap: 12 },
  avatar: {
    width: 36, height: 36, borderRadius: '50%',
    background: 'rgba(255,255,255,0.25)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 13, border: '2px solid rgba(255,255,255,0.5)',
  },
  name: { fontSize: 14, fontWeight: 500 },
  btnLogout: {
    padding: '5px 14px',
    border: '1.5px solid rgba(255,255,255,0.5)',
    borderRadius: 8,
    background: 'rgba(255,255,255,0.15)',
    color: '#fff',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 500,
    backdropFilter: 'blur(4px)',
  },
};
