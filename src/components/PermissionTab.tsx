// File: PermissionTab.tsx

import { useState, useEffect } from 'react';
import { Permission } from '../types/permission';
import { getPermissions, updatePermissions } from '../api/permissionApi';

interface Props {
  userId: number;
}

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | '...')[] = [];
    if (page <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', totalPages);
    } else if (page >= totalPages - 3) {
      pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
    }
    return pages;
  };

  return (
    <div style={styles.pagination}>
      {page > 1 && <button onClick={() => onChange(1)} style={styles.pageBtn}>«</button>}
      <button disabled={page === 1} onClick={() => onChange(page - 1)} style={styles.pageBtn}>‹</button>
      {getPages().map((p, i) =>
        p === '...'
          ? <span key={`e${i}`} style={styles.ellipsis}>…</span>
          : <button key={p} onClick={() => onChange(p as number)}
              style={{ ...styles.pageBtn, ...(p === page ? styles.pageBtnActive : {}) }}
            >{p}</button>
      )}
      <button disabled={page === totalPages || totalPages === 0} onClick={() => onChange(page + 1)} style={styles.pageBtn}>›</button>
      {page < totalPages && <button onClick={() => onChange(totalPages)} style={styles.pageBtn}>»</button>}
    </div>
  );
}

export default function PermissionTab({ userId }: Props) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortCol, setSortCol] = useState<'Permission_Name' | 'Description' | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setLoading(true);
    getPermissions(userId)
      .then(data => {
        setPermissions(data);
        setChecked(new Set(data.filter(p => p.Enabled).map(p => p.PermissionId)));
      })
      .catch(() => setMessage({ type: 'error', text: 'Failed to load permissions.' }))
      .finally(() => setLoading(false));
  }, [userId]);

  const toggle = (id: number) => {
    setChecked(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const withMinDelay = (fn: () => Promise<void>, ms = 1000) => async () => {
    const [result] = await Promise.allSettled([fn(), new Promise(r => setTimeout(r, ms))]);
    if (result.status === 'rejected') throw result.reason;
  };

  const handleUpdate = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await withMinDelay(() => updatePermissions(userId, Array.from(checked)).then(() => {}))();
      setMessage({ type: 'success', text: 'Permissions updated successfully.' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to update permissions.' });
    } finally {
      setSaving(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setMessage(null);
    try {
      let data: Permission[] = [];
      await withMinDelay(async () => {
        data = await getPermissions(userId);
      })();
      setPermissions(data);
      setChecked(new Set(data.filter(p => p.Enabled).map(p => p.PermissionId)));
      setPage(1);
    } catch {
      setMessage({ type: 'error', text: 'Failed to refresh permissions.' });
    } finally {
      setRefreshing(false);
    }
  };

  const handleSort = (col: 'Permission_Name' | 'Description') => {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
    setPage(1);
  };

  const safePermissions = Array.isArray(permissions) ? permissions : [];
  const filtered = search.trim()
    ? safePermissions.filter(p =>
        p.Permission_Name.toLowerCase().includes(search.toLowerCase()) ||
        (p.Description ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : safePermissions;
  const sorted = sortCol
    ? [...filtered].sort((a, b) => {
        const av = (a[sortCol] ?? '').toLowerCase();
        const bv = (b[sortCol] ?? '').toLowerCase();
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      })
    : filtered;
  const totalPages = Math.ceil(sorted.length / pageSize);
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  if (loading) return <div style={styles.loading}>Loading permissions...</div>;

  const RefreshBtn = () => (
    <button onClick={handleRefresh} disabled={refreshing} style={styles.btnRefresh} title="Refresh permissions">
      <svg
        width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        style={{ display: 'block', animation: refreshing ? 'permSpin 0.7s linear infinite' : 'none' }}
      >
        <polyline points="23 4 23 10 17 10" />
        <polyline points="1 20 1 14 7 14" />
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
      </svg>
    </button>
  );

  return (
    <>
      <style>{`@keyframes permSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <div>
        {message && (
          <div style={message.type === 'success' ? styles.success : styles.error}>{message.text}</div>
        )}

        {/* Top toolbar */}
        <div style={styles.toolbar}>
          <div style={styles.toolbarLeft}>
            <input
              type="text" placeholder="Search permissions..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              style={styles.searchInput}
            />
            <div style={styles.pageSizeWrap}>
              <label style={styles.pageSizeLabel}>Show</label>
              <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} style={styles.pageSizeSelect}>
                {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <label style={styles.pageSizeLabel}>per page</label>
            </div>
          </div>
          <div style={styles.btnGroup}>
            <RefreshBtn />
            <button onClick={handleUpdate} disabled={saving} style={styles.btnUpdate}>
              {saving ? 'Saving...' : 'Update Permissions'}
            </button>
          </div>
        </div>

        {/* Top pagination */}
        <div style={{ marginBottom: 12 }}>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={{ ...styles.th, width: 50 }}>Use</th>
                <th style={{ ...styles.th, width: 200, cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('Permission_Name')}>
                  Permission Name {sortCol === 'Permission_Name' ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ' ⇅'}
                </th>
                <th style={{ ...styles.th, cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('Description')}>
                  Description {sortCol === 'Description' ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ' ⇅'}
                </th>
              </tr>
            </thead>
            <tbody>
              {paged.map((p, i) => (
                <tr key={p.PermissionId}
                  style={{ ...styles.row, background: i % 2 === 0 ? '#fff' : '#f8faff' }}
                  onClick={() => toggle(p.PermissionId)}
                >
                  <td style={{ ...styles.td, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                    <input type="checkbox" checked={checked.has(p.PermissionId)}
                      onChange={() => toggle(p.PermissionId)} style={styles.checkbox} />
                  </td>
                  <td style={styles.td}>{p.Permission_Name}</td>
                  <td style={{ ...styles.td, color: '#94a3b8' }}>{p.Description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom pagination + buttons */}
        <div style={styles.footer}>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          <div style={styles.btnGroup}>
            <RefreshBtn />
            <button onClick={handleUpdate} disabled={saving} style={styles.btnUpdate}>
              {saving ? 'Saving...' : 'Update Permissions'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  loading: { padding: 24, textAlign: 'center', color: '#94a3b8' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  toolbarLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  searchInput: {
    padding: '7px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8,
    fontSize: 13, color: '#334155', background: '#fff', outline: 'none', width: 220,
  },
  pageSizeWrap: { display: 'flex', alignItems: 'center', gap: 8 },
  pageSizeLabel: { fontSize: 13, color: '#64748b' },
  pageSizeSelect: {
    padding: '5px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8,
    fontSize: 13, color: '#334155', background: '#fff', cursor: 'pointer', outline: 'none',
  },
  tableWrap: { borderRadius: 10, overflow: 'hidden', border: '1px solid #e8eaf6' },
  table: { width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' },
  th: {
    padding: '10px 14px', textAlign: 'left', fontSize: 12, fontWeight: 600,
    background: 'linear-gradient(135deg, #667eea, #764ba2)', color: '#fff',
    textTransform: 'uppercase', letterSpacing: '0.04em',
  },
  row: { cursor: 'pointer', transition: 'background 0.15s' },
  td: { padding: '10px 14px', fontSize: 13, color: '#334155', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' },
  checkbox: { width: 16, height: 16, cursor: 'pointer', accentColor: '#667eea' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  pagination: { display: 'flex', alignItems: 'center', gap: 4 },
  ellipsis: { padding: '0 4px', color: '#94a3b8', fontSize: 13 },
  pageBtn: {
    padding: '5px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8,
    cursor: 'pointer', background: '#fff', color: '#64748b', fontSize: 13, minWidth: 32,
  },
  pageBtnActive: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', borderColor: 'transparent',
  },
  btnGroup: { display: 'flex', gap: 8, alignItems: 'center' },
  btnRefresh: {
    width: 36, height: 36, padding: 0, border: '1.5px solid #e2e8f0', borderRadius: 10,
    background: '#fff', color: '#64748b', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  btnUpdate: {
    padding: '9px 22px', border: 'none', borderRadius: 10,
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(102,126,234,0.35)',
  },
  success: {
    background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10,
    padding: '9px 14px', marginBottom: 12, color: '#16a34a', fontSize: 13,
  },
  error: {
    background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10,
    padding: '9px 14px', marginBottom: 12, color: '#dc2626', fontSize: 13,
  },
};
