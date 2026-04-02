interface Props {
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, total, pageSize, onChange }: Props) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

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
    <div style={styles.wrap}>
      {page > 1 && <button onClick={() => onChange(1)} style={styles.btn}>«</button>}
      <button disabled={page === 1} onClick={() => onChange(page - 1)} style={styles.btn}>‹</button>
      {getPages().map((p, i) =>
        p === '...'
          ? <span key={`e${i}`} style={styles.ellipsis}>…</span>
          : <button key={p} onClick={() => onChange(p as number)}
              style={{ ...styles.btn, ...(p === page ? styles.active : {}) }}
            >{p}</button>
      )}
      <button disabled={page === totalPages} onClick={() => onChange(page + 1)} style={styles.btn}>›</button>
      {page < totalPages && <button onClick={() => onChange(totalPages)} style={styles.btn}>»</button>}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: { display: 'flex', gap: 4, justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  btn: {
    padding: '6px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8,
    cursor: 'pointer', background: '#fff', color: '#64748b',
    fontWeight: 500, fontSize: 14, minWidth: 36,
  },
  active: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', borderColor: 'transparent',
    boxShadow: '0 2px 8px rgba(102,126,234,0.35)',
  },
  ellipsis: { padding: '0 4px', color: '#94a3b8', fontSize: 14 },
};
