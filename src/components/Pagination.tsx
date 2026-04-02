interface Props {
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, total, pageSize, onChange }: Props) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  return (
    <div style={styles.wrap}>
      <button disabled={page === 1} onClick={() => onChange(page - 1)} style={styles.btn}>‹</button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
        <button
          key={p} onClick={() => onChange(p)}
          style={{ ...styles.btn, ...(p === page ? styles.active : {}) }}
        >
          {p}
        </button>
      ))}
      <button disabled={page === totalPages} onClick={() => onChange(page + 1)} style={styles.btn}>›</button>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: { display: 'flex', gap: 6, justifyContent: 'center', marginTop: 20 },
  btn: {
    padding: '6px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8,
    cursor: 'pointer', background: '#fff', color: '#64748b',
    fontWeight: 500, fontSize: 14,
  },
  active: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff', borderColor: 'transparent',
    boxShadow: '0 2px 8px rgba(102,126,234,0.35)',
  },
};
