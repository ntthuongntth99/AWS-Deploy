// File: TenantTab.tsx

import { useState, useEffect } from 'react';
import { Tenant } from '../types/tenant';
import { getTenants, updateTenants } from '../api/tenantApi';

interface Props {
  userId: number;
}

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

// Per-tenant mutable state
interface TenantState {
  canViewName: boolean;
  canViewContent: boolean;
}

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

export default function TenantTab({ userId }: Props) {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [states, setStates] = useState<Map<number, TenantState>>(new Map());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortCol, setSortCol] = useState<'TenantName' | 'Description' | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const applyData = (data: Tenant[]) => {
    setTenants(data);
    const map = new Map<number, TenantState>();
    data.forEach(t => map.set(t.TenantId, { canViewName: !!t.CanViewName, canViewContent: !!t.CanViewContent }));
    setStates(map);
  };

  const withDelay = async (fn: () => Promise<void>) => {
    await Promise.all([fn(), new Promise(r => setTimeout(r, 1000))]);
  };

  useEffect(() => {
    setLoading(true);
    getTenants(userId)
      .then(applyData)
      .catch(() => setMessage({ type: 'error', text: 'Failed to load tenants.' }))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setMessage(null);
    try {
      await withDelay(async () => { applyData(await getTenants(userId)); setPage(1); });
    } catch {
      setMessage({ type: 'error', text: 'Failed to refresh tenants.' });
    } finally {
      setRefreshing(false);
    }
  };

  const handleUpdate = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const payload = Array.from(states.entries()).map(([tenantId, s]) => ({
        tenantId,
        canViewName: s.canViewName,
        canViewContent: s.canViewContent,
      }));
      await withDelay(() => updateTenants(userId, payload).then(() => {}));
      setMessage({ type: 'success', text: 'Tenant permissions updated successfully.' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to update tenant permissions.' });
    } finally {
      setSaving(false);
    }
  };

  const toggle = (tenantId: number, field: keyof TenantState) => {
    setStates(prev => {
      const next = new Map(prev);
      const cur = next.get(tenantId)!;
      next.set(tenantId, { ...cur, [field]: !cur[field] });
      return next;
    });
  };

  const handleSort = (col: 'TenantName' | 'Description') => {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
    setPage(1);
  };

  const safeTenants = Array.isArray(tenants) ? tenants : [];
  const filtered = search.trim()
    ? safeTenants.filter(t =>
        t.TenantName.toLowerCase().includes(search.toLowerCase()) ||
        (t.Description ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : safeTenants;
  const sorted = sortCol
    ? [...filtered].sort((a, b) => {
        const av = (a[sortCol] ?? '').toLowerCase();
        const bv = (b[sortCol] ?? '').toLowerCase();
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      })
    : filtered;
  const totalPages = Math.ceil(sorted.length / pageSize);
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  if (loading) return <div style={styles.loading}>Loading tenants...</div>;

  const RefreshBtn = () => (
    <button onClick={handleRefresh} disabled={refreshing} style={styles.btnRefresh} title="Refresh tenants">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        style={{ display: 'block', animation: refreshing ? 'tenantSpin 0.7s linear infinite' : 'none' }}
      >
        <polyline points="23 4 23 10 17 10" />
        <polyline points="1 20 1 14 7 14" />
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
      </svg>
    </button>
  );

  return (
    <>
      <style>{`@keyframes tenantSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <div>
        {message && (
          <div style={message.type === 'success' ? styles.success : styles.error}>{message.text}</div>
        )}

        {/* Top toolbar */}
        <div style={styles.toolbar}>
          <div style={styles.toolbarLeft}>
            <input
              type="text" placeholder="Search tenants..."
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
                <th style={{ ...styles.th, width: 200, cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('TenantName')}>
                  Tenant Name {sortCol === 'TenantName' ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
                </th>
                <th style={{ ...styles.th, width: 100, textAlign: 'center' }}>View Name</th>
                <th style={{ ...styles.th, width: 120, textAlign: 'center' }}>View Content</th>
                <th style={{ ...styles.th, cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('Description')}>
                  Description {sortCol === 'Description' ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
                </th>
              </tr>
            </thead>
            <tbody>
              {paged.map((t, i) => {
                const state = states.get(t.TenantId)!;
                return (
                  <tr key={t.TenantId} style={{ background: i % 2 === 0 ? '#fff' : '#f8faff' }}>
                    <td style={styles.td}>{t.TenantName}</td>
                    <td style={{ ...styles.td, textAlign: 'center' }}>
                      <input type="checkbox" checked={state.canViewName}
                        onChange={() => toggle(t.TenantId, 'canViewName')} style={styles.checkbox} />
                    </td>
                    <td style={{ ...styles.td, textAlign: 'center' }}>
                      <input type="checkbox" checked={state.canViewContent}
                        onChange={() => toggle(t.TenantId, 'canViewContent')} style={styles.checkbox} />
                    </td>
                    <td style={{ ...styles.td, color: '#94a3b8' }}>{t.Description}</td>
                  </tr>
                );
              })}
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
