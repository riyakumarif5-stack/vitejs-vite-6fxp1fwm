import React, { useState, useEffect, useRef } from 'react';

// ── USERS ────────────────────────────────────────────────────────────────────
const USERS = [
  {
    id: 'e1',
    name: 'Priya Sharma',
    email: 'priya.sharma@test.com',
    password: 'Test@1234',
    role: 'employee',
    managerId: 'm1',
    department: 'Sales',
  },
  {
    id: 'e2',
    name: 'Rahul Verma',
    email: 'rahul.verma@test.com',
    password: 'Test@1234',
    role: 'employee',
    managerId: 'm1',
    department: 'Operations',
  },
  {
    id: 'e3',
    name: 'Anjali Singh',
    email: 'anjali.singh@test.com',
    password: 'Test@1234',
    role: 'employee',
    managerId: 'm1',
    department: 'Finance',
  },
  {
    id: 'e4',
    name: 'Karan Mehta',
    email: 'karan.mehta@test.com',
    password: 'Test@1234',
    role: 'employee',
    managerId: 'm1',
    department: 'Technology',
  },
  {
    id: 'e5',
    name: 'Sneha Patel',
    email: 'sneha.patel@test.com',
    password: 'Test@1234',
    role: 'employee',
    managerId: 'm1',
    department: 'HR',
  },
  {
    id: 'm1',
    name: 'Alex Manager',
    email: 'manager@test.com',
    password: 'Test@1234',
    role: 'manager',
    department: 'Management',
  },
  {
    id: 'a1',
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'Test@1234',
    role: 'admin',
    department: 'HR',
  },
];

const THRUST_AREAS = [
  'Sales',
  'Operations',
  'Finance',
  'HR',
  'Technology',
  'Customer Service',
];
const UOM_TYPES = [
  'Numeric - Higher is better',
  'Numeric - Lower is better',
  '% - Higher is better',
  '% - Lower is better',
  'Timeline',
  'Zero-based',
];
const STATUSES = ['Not Started', 'On Track', 'Completed'];
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const QUARTER_WINDOWS = {
  Q1: 'July',
  Q2: 'October',
  Q3: 'January',
  Q4: 'March/April',
};

function calcScore(uom, target, actual) {
  if (!actual || !target) return 0;
  const t = parseFloat(target),
    a = parseFloat(actual);
  if (isNaN(t) || isNaN(a) || t === 0 || a === 0) return 0;
  if (uom.includes('Higher')) return Math.min(100, Math.round((a / t) * 100));
  if (uom.includes('Lower')) return Math.min(100, Math.round((t / a) * 100));
  if (uom === 'Zero-based') return a === 0 ? 100 : 0;
  if (uom === 'Timeline')
    return a <= t ? 100 : Math.max(0, Math.round((t / a) * 100));
  return 0;
}

// ── THEME ────────────────────────────────────────────────────────────────────
const DARK = {
  bg: '#0f1117',
  card: '#1a1d27',
  border: '#2d3148',
  text: '#f1f5f9',
  sub: '#64748b',
  muted: '#94a3b8',
  accent: '#22d3ee',
  accentBg: '#22d3ee18',
  green: '#22c55e',
  greenBg: '#22c55e18',
  yellow: '#eab308',
  yellowBg: '#eab30818',
  red: '#ef4444',
  redBg: '#ef444418',
  blue: '#60a5fa',
  blueBg: '#60a5fa18',
  sidebar: '#13151f',
  input: '#0f1117',
};
const LIGHT = {
  bg: '#f8fafc',
  card: '#ffffff',
  border: '#e2e8f0',
  text: '#0f172a',
  sub: '#64748b',
  muted: '#94a3b8',
  accent: '#0891b2',
  accentBg: '#0891b218',
  green: '#16a34a',
  greenBg: '#16a34a18',
  yellow: '#ca8a04',
  yellowBg: '#ca8a0418',
  red: '#dc2626',
  redBg: '#dc262618',
  blue: '#2563eb',
  blueBg: '#2563eb18',
  sidebar: '#1e293b',
  input: '#f1f5f9',
};

// ── MINI CHART COMPONENTS ────────────────────────────────────────────────────
function PieChart({ data, size = 120 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total)
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: '#2d3148',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 12,
          color: '#64748b',
        }}
      >
        No data
      </div>
    );
  let offset = 0;
  const cx = size / 2,
    cy = size / 2,
    r = size / 2 - 6;
  const slices = data.map((d) => {
    const pct = d.value / total;
    const angle = pct * 360;
    const start = offset;
    offset += angle;
    const r1 = (start * Math.PI) / 180,
      r2 = ((start + angle) * Math.PI) / 180;
    const x1 = cx + r * Math.sin(r1),
      y1 = cy - r * Math.cos(r1);
    const x2 = cx + r * Math.sin(r2),
      y2 = cy - r * Math.cos(r2);
    const large = angle > 180 ? 1 : 0;
    return {
      path: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`,
      color: d.color,
      label: d.label,
      value: d.value,
    };
  });
  return (
    <svg width={size} height={size}>
      {slices.map((s, i) => (
        <path key={i} d={s.path} fill={s.color} opacity={0.85} />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.5} fill="transparent" />
    </svg>
  );
}

function BarChart({ data, height = 100, t }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 8,
        height,
        paddingTop: 8,
      }}
    >
      {data.map((d, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <div style={{ fontSize: 10, color: t.muted, fontWeight: 600 }}>
            {d.value}%
          </div>
          <div
            style={{
              width: '100%',
              height: Math.max(4, (d.value / max) * (height - 30)),
              background: d.color || t.accent,
              borderRadius: '4px 4px 0 0',
              transition: 'height 0.4s',
            }}
          />
          <div
            style={{
              fontSize: 10,
              color: t.sub,
              textAlign: 'center',
              lineHeight: 1.2,
            }}
          >
            {d.label}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProgressRing({ pct, size = 64, color }) {
  const r = size / 2 - 5,
    circ = 2 * Math.PI * r;
  const dash = circ * (pct / 100);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#2d3148"
        strokeWidth={5}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.5s' }}
      />
    </svg>
  );
}

// ── STYLES ───────────────────────────────────────────────────────────────────
function makeS(t) {
  return {
    app: {
      display: 'flex',
      minHeight: '100vh',
      fontFamily: "'DM Sans',sans-serif",
      background: t.bg,
      color: t.text,
    },
    sidebar: {
      width: 240,
      background: t.sidebar,
      display: 'flex',
      flexDirection: 'column',
      padding: '0 0 16px',
      flexShrink: 0,
    },
    logo: {
      padding: '22px 20px 18px',
      fontSize: 17,
      fontWeight: 800,
      color: t.accent,
      letterSpacing: 1,
      borderBottom: `1px solid #ffffff18`,
    },
    navItem: (a) => ({
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 20px',
      margin: '2px 8px',
      borderRadius: 8,
      cursor: 'pointer',
      fontSize: 14,
      fontWeight: 500,
      background: a ? `${t.accent}22` : 'transparent',
      color: a ? t.accent : '#94a3b8',
      transition: 'all 0.15s',
    }),
    userBox: {
      marginTop: 'auto',
      padding: '16px 20px',
      borderTop: '#ffffff18 1px solid',
    },
    main: { flex: 1, padding: '32px 36px', overflowY: 'auto', minWidth: 0 },
    pageTitle: {
      fontSize: 26,
      fontWeight: 700,
      color: t.text,
      marginBottom: 4,
    },
    pageSub: { fontSize: 13, color: t.sub, marginBottom: 24 },
    card: {
      background: t.card,
      border: `1px solid ${t.border}`,
      borderRadius: 12,
      padding: '20px 24px',
      marginBottom: 16,
    },
    statGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 14,
      marginBottom: 20,
    },
    statCard: {
      background: t.card,
      border: `1px solid ${t.border}`,
      borderRadius: 12,
      padding: '18px 20px',
    },
    statLabel: {
      fontSize: 11,
      color: t.sub,
      marginBottom: 6,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    statVal: { fontSize: 26, fontWeight: 700, color: t.accent },
    btn: (v = 'primary') => ({
      padding: '8px 18px',
      borderRadius: 8,
      border: 'none',
      cursor: 'pointer',
      fontSize: 13,
      fontWeight: 600,
      transition: 'opacity 0.15s',
      background:
        v === 'primary'
          ? t.accent
          : v === 'danger'
          ? t.red
          : v === 'success'
          ? t.green
          : v === 'ghost'
          ? 'transparent'
          : t.border,
      color: v === 'ghost' ? t.muted : v === 'secondary' ? t.text : '#0f1117',
    }),
    input: {
      background: t.input,
      border: `1px solid ${t.border}`,
      borderRadius: 8,
      padding: '9px 12px',
      color: t.text,
      fontSize: 14,
      width: '100%',
      outline: 'none',
      boxSizing: 'border-box',
    },
    select: {
      background: t.input,
      border: `1px solid ${t.border}`,
      borderRadius: 8,
      padding: '9px 12px',
      color: t.text,
      fontSize: 14,
      width: '100%',
      outline: 'none',
      boxSizing: 'border-box',
    },
    textarea: {
      background: t.input,
      border: `1px solid ${t.border}`,
      borderRadius: 8,
      padding: '9px 12px',
      color: t.text,
      fontSize: 14,
      width: '100%',
      outline: 'none',
      resize: 'vertical',
      minHeight: 72,
      boxSizing: 'border-box',
    },
    label: {
      fontSize: 12,
      color: t.muted,
      marginBottom: 5,
      display: 'block',
      fontWeight: 500,
    },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: {
      padding: '10px 14px',
      textAlign: 'left',
      fontSize: 11,
      color: t.sub,
      borderBottom: `1px solid ${t.border}`,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    td: {
      padding: '12px 14px',
      fontSize: 13,
      borderBottom: `1px solid ${t.border}22`,
      color: t.muted,
    },
    badge: (c, th) => ({
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 600,
      background:
        c === 'green'
          ? th.greenBg
          : c === 'yellow'
          ? th.yellowBg
          : c === 'red'
          ? th.redBg
          : c === 'blue'
          ? th.blueBg
          : c === 'cyan'
          ? th.accentBg
          : th.border,
      color:
        c === 'green'
          ? th.green
          : c === 'yellow'
          ? th.yellow
          : c === 'red'
          ? th.red
          : c === 'blue'
          ? th.blue
          : c === 'cyan'
          ? th.accent
          : th.muted,
    }),
    error: { color: t.red, fontSize: 12, marginTop: 4 },
    success: { color: t.green, fontSize: 12, marginTop: 4 },
    barWrap: {
      height: 6,
      borderRadius: 3,
      background: t.border,
      position: 'relative',
      overflow: 'hidden',
      width: '100%',
    },
    barFill: (pct, th) => ({
      height: '100%',
      borderRadius: 3,
      width: `${Math.min(100, pct)}%`,
      background: pct >= 80 ? th.green : pct >= 50 ? th.yellow : th.red,
      transition: 'width 0.4s',
    }),
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
    tabBar: {
      display: 'flex',
      gap: 4,
      marginBottom: 18,
      background: t.input,
      padding: 4,
      borderRadius: 10,
      width: 'fit-content',
    },
    tab: (a, th) => ({
      padding: '6px 16px',
      borderRadius: 7,
      fontSize: 13,
      fontWeight: 500,
      cursor: 'pointer',
      border: 'none',
      background: a ? th.accent : 'transparent',
      color: a ? '#0f1117' : th.sub,
      transition: 'all 0.15s',
    }),
    row: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
    divider: { borderTop: `1px solid ${t.border}`, margin: '16px 0' },
    alertBox: (c, th) => ({
      background:
        c === 'green' ? th.greenBg : c === 'red' ? th.redBg : th.yellowBg,
      border: `1px solid ${
        c === 'green' ? th.green : c === 'red' ? th.red : th.yellow
      }44`,
      borderRadius: 10,
      padding: '12px 16px',
      marginBottom: 14,
      color: c === 'green' ? th.green : c === 'red' ? th.red : th.yellow,
    }),
  };
}

function statusBadge(s, t) {
  const map = {
    Draft: 'grey',
    'Pending Approval': 'yellow',
    Approved: 'green',
    Rejected: 'red',
  };
  return <span style={makeS(t).badge(map[s] || 'grey', t)}>{s}</span>;
}
function tick(v) {
  return <span style={{ fontSize: 16 }}>{v ? '✅' : '❌'}</span>;
}

// ── LOGIN ────────────────────────────────────────────────────────────────────
function LoginPage({ onLogin, theme, toggleTheme }) {
  const t = theme === 'dark' ? DARK : LIGHT;
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  function attempt(e, p) {
    setLoading(true);
    setErr('');
    setTimeout(() => {
      const u = USERS.find((u) => u.email === e && u.password === p);
      if (u) onLogin(u);
      else {
        setErr('Invalid email or password. Please try again.');
        setLoading(false);
      }
    }, 600);
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        fontFamily: "'DM Sans',sans-serif",
        background: t.bg,
      }}
    >
      {/* Left panel */}
      <div
        style={{
          flex: 1,
          background:
            theme === 'dark'
              ? 'linear-gradient(135deg,#0f1117 0%,#1a1d27 60%,#0e2233 100%)'
              : 'linear-gradient(135deg,#0f172a 0%,#1e3a5f 60%,#0c4a6e 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '60px 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage:
              'radial-gradient(circle at 20% 50%, #22d3ee08 0%, transparent 60%), radial-gradient(circle at 80% 20%, #60a5fa08 0%, transparent 50%)',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              fontSize: 11,
              color: t.accent,
              letterSpacing: 3,
              marginBottom: 20,
              textTransform: 'uppercase',
              fontWeight: 700,
              border: `1px solid ${t.accent}44`,
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: 20,
            }}
          >
            AtomQuest Hackathon 1.0
          </div>
          <div
            style={{
              fontSize: 52,
              fontWeight: 900,
              color: '#ffffff',
              lineHeight: 1.1,
              marginBottom: 16,
            }}
          >
            Align your
            <br />
            <span style={{ color: t.accent }}>goals.</span>
            <br />
            Track your
            <br />
            <span style={{ color: '#60a5fa' }}>growth.</span>
          </div>
          <div
            style={{
              fontSize: 15,
              color: '#94a3b8',
              lineHeight: 1.8,
              maxWidth: 380,
              marginBottom: 40,
            }}
          >
            A structured digital portal for goal setting, quarterly check-ins,
            and performance visibility — built for modern organisations.
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {[
              { icon: '🎯', label: 'Goal Tracking' },
              { icon: '📊', label: 'Analytics' },
              { icon: '🔒', label: 'Audit Ready' },
            ].map((f) => (
              <div
                key={f.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: '#64748b',
                  fontSize: 13,
                }}
              >
                <span style={{ fontSize: 18 }}>{f.icon}</span>
                {f.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div
        style={{
          width: 460,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 48,
          background: t.card,
        }}
      >
        <div style={{ width: '100%' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 32,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 800,
                  color: t.text,
                  marginBottom: 4,
                }}
              >
                Sign in
              </div>
              <div style={{ fontSize: 14, color: t.sub }}>
                Enter your company credentials
              </div>
            </div>
            <button
              onClick={toggleTheme}
              style={{
                background: t.input,
                border: `1px solid ${t.border}`,
                borderRadius: 8,
                padding: '8px 12px',
                cursor: 'pointer',
                fontSize: 18,
                color: t.text,
              }}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>

          <label
            style={{
              fontSize: 12,
              color: t.muted,
              fontWeight: 600,
              letterSpacing: 0.5,
              display: 'block',
              marginBottom: 6,
            }}
          >
            EMAIL ADDRESS
          </label>
          <input
            style={{
              ...makeS(t).input,
              marginBottom: 14,
              padding: '11px 14px',
            }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="yourname@test.com"
            type="email"
            onKeyDown={(e) => e.key === 'Enter' && attempt(email, pass)}
          />

          <label
            style={{
              fontSize: 12,
              color: t.muted,
              fontWeight: 600,
              letterSpacing: 0.5,
              display: 'block',
              marginBottom: 6,
            }}
          >
            PASSWORD
          </label>
          <input
            style={{ ...makeS(t).input, marginBottom: 6, padding: '11px 14px' }}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="••••••••"
            type="password"
            onKeyDown={(e) => e.key === 'Enter' && attempt(email, pass)}
          />

          {err && (
            <div
              style={{
                color: t.red,
                fontSize: 13,
                marginBottom: 12,
                padding: '8px 12px',
                background: t.redBg,
                borderRadius: 8,
              }}
            >
              {err}
            </div>
          )}

          <button
            disabled={loading}
            style={{
              ...makeS(t).btn('primary'),
              width: '100%',
              padding: '12px',
              marginTop: 8,
              fontSize: 15,
              opacity: loading ? 0.7 : 1,
            }}
            onClick={() => attempt(email, pass)}
          >
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>

          <div
            style={{
              marginTop: 28,
              padding: 16,
              background: t.bg,
              borderRadius: 12,
              border: `1px solid ${t.border}`,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: t.sub,
                marginBottom: 10,
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontWeight: 600,
              }}
            >
              Demo Accounts
            </div>
            {[
              {
                name: 'Priya Sharma',
                email: 'priya.sharma@test.com',
                role: 'Employee',
                color: t.green,
              },
              {
                name: 'Alex Manager',
                email: 'manager@test.com',
                role: 'Manager',
                color: t.blue,
              },
              {
                name: 'Admin User',
                email: 'admin@test.com',
                role: 'Admin',
                color: t.accent,
              },
            ].map((u) => (
              <div
                key={u.email}
                onClick={() => {
                  setEmail(u.email);
                  setPass('Test@1234');
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  marginBottom: 4,
                  border: `1px solid transparent`,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = t.accentBg)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = 'transparent')
                }
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>
                    {u.name}
                  </div>
                  <div style={{ fontSize: 11, color: t.sub }}>{u.email}</div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    padding: '2px 8px',
                    borderRadius: 20,
                    background: `${u.color}22`,
                    color: u.color,
                    fontWeight: 600,
                  }}
                >
                  {u.role}
                </span>
              </div>
            ))}
            <div
              style={{
                fontSize: 11,
                color: t.sub,
                marginTop: 8,
                textAlign: 'center',
              }}
            >
              Click any account to auto-fill · Password: Test@1234
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── SHELL ────────────────────────────────────────────────────────────────────
function Shell({
  user,
  onLogout,
  children,
  nav,
  activeNav,
  setActiveNav,
  theme,
  toggleTheme,
}) {
  const t = theme === 'dark' ? DARK : LIGHT;
  const S = makeS(t);
  return (
    <div style={S.app}>
      <div style={S.sidebar}>
        <div style={S.logo}>⬡ GOALPORTAL</div>
        <div style={{ padding: '12px 8px', flex: 1 }}>
          {nav.map((n) => (
            <div
              key={n.key}
              style={S.navItem(activeNav === n.key)}
              onClick={() => setActiveNav(n.key)}
            >
              <span style={{ fontSize: 17 }}>{n.icon}</span>
              {n.label}
            </div>
          ))}
        </div>
        <div style={S.userBox}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9' }}>
            {user.name}
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>
            {user.email}
          </div>
          <span
            style={{
              ...S.badge('cyan', t),
              fontSize: 10,
              textTransform: 'capitalize',
            }}
          >
            {user.role}
          </span>
          <div style={{ ...S.row, marginTop: 10, gap: 6 }}>
            <button
              onClick={toggleTheme}
              style={{
                background: '#ffffff18',
                border: 'none',
                borderRadius: 6,
                padding: '6px 10px',
                cursor: 'pointer',
                fontSize: 15,
                color: '#fff',
                flex: 1,
              }}
            >
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button
              style={{
                ...S.btn('ghost'),
                padding: '6px 10px',
                fontSize: 12,
                color: '#ef4444',
              }}
              onClick={onLogout}
            >
              Exit
            </button>
          </div>
        </div>
      </div>
      <div style={S.main}>{children}</div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// EMPLOYEE
// ════════════════════════════════════════════════════════════════
function EmployeeApp({
  user,
  goals,
  setGoals,
  checkins,
  setCheckins,
  onLogout,
  theme,
  toggleTheme,
}) {
  const [page, setPage] = useState('dashboard');
  const t = theme === 'dark' ? DARK : LIGHT;
  const S = makeS(t);
  const myGoals = goals.filter((g) => g.employeeId === user.id);
  const approved = myGoals.filter((g) => g.status === 'Approved');
  const totalW = myGoals.reduce((s, g) => s + Number(g.weightage || 0), 0);
  const sheetStatus = myGoals[0]?.sheetStatus || 'Draft';

  const avgProgress = approved.length
    ? Math.round(
        approved.reduce((s, g) => {
          const acts = QUARTERS.map(
            (q) =>
              checkins.find((c) => c.goalId === g.id && c.q === q)?.actual || ''
          ).filter(Boolean);
          const best = acts.length
            ? calcScore(g.uom, g.target, acts[acts.length - 1])
            : 0;
          return s + best;
        }, 0) / approved.length
      )
    : 0;

  const nav = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'goals', icon: '🎯', label: 'My Goals' },
    { key: 'checkins', icon: '📅', label: 'Check-ins' },
    { key: 'progress', icon: '📈', label: 'My Progress' },
  ];

  return (
    <Shell
      user={user}
      onLogout={onLogout}
      nav={nav}
      activeNav={page}
      setActiveNav={setPage}
      theme={theme}
      toggleTheme={toggleTheme}
    >
      {page === 'dashboard' && (
        <EmpDashboard
          user={user}
          myGoals={myGoals}
          totalW={totalW}
          avgProgress={avgProgress}
          sheetStatus={sheetStatus}
          setPage={setPage}
          checkins={checkins}
          t={t}
          S={S}
        />
      )}
      {page === 'goals' && (
        <EmpGoals
          user={user}
          goals={goals}
          setGoals={setGoals}
          myGoals={myGoals}
          totalW={totalW}
          sheetStatus={sheetStatus}
          t={t}
          S={S}
        />
      )}
      {page === 'checkins' && (
        <EmpCheckins
          user={user}
          myGoals={myGoals}
          checkins={checkins}
          setCheckins={setCheckins}
          t={t}
          S={S}
        />
      )}
      {page === 'progress' && (
        <EmpProgress
          user={user}
          myGoals={myGoals}
          checkins={checkins}
          t={t}
          S={S}
        />
      )}
    </Shell>
  );
}

function EmpDashboard({
  user,
  myGoals,
  totalW,
  avgProgress,
  sheetStatus,
  setPage,
  checkins,
  t,
  S,
}) {
  const approved = myGoals.filter((g) => g.status === 'Approved');
  const thrustData = THRUST_AREAS.map((ta, i) => ({
    label: ta.slice(0, 4),
    value: myGoals.filter((g) => g.thrustArea === ta).length,
    color: ['#22d3ee', '#60a5fa', '#a78bfa', '#34d399', '#f59e0b', '#f87171'][
      i
    ],
  })).filter((d) => d.value > 0);

  return (
    <>
      <div style={S.pageTitle}>Welcome, {user.name.split(' ')[0]} 👋</div>
      <div style={S.pageSub}>FY 2026 · Goal Setting & Tracking Portal</div>
      <div style={S.statGrid}>
        <div style={S.statCard}>
          <div style={S.statLabel}>Total Goals</div>
          <div style={S.statVal}>
            {myGoals.length}{' '}
            <span style={{ fontSize: 12, color: t.sub }}>/ 8 max</span>
          </div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Sheet Status</div>
          <div style={{ marginTop: 6 }}>{statusBadge(sheetStatus, t)}</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Weightage Used</div>
          <div
            style={{
              ...S.statVal,
              color: totalW === 100 ? t.green : totalW > 100 ? t.red : t.accent,
            }}
          >
            {totalW}%
          </div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Avg Progress</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginTop: 4,
            }}
          >
            <ProgressRing
              pct={avgProgress}
              size={52}
              color={
                avgProgress >= 80
                  ? t.green
                  : avgProgress >= 50
                  ? t.yellow
                  : t.red
              }
            />
            <span style={{ fontSize: 22, fontWeight: 700, color: t.accent }}>
              {avgProgress}%
            </span>
          </div>
        </div>
      </div>

      {/* Notification banners */}
      {sheetStatus === 'Rejected' && (
        <div style={S.alertBox('red', t)}>
          ❌ <strong>Goals Rejected:</strong>{' '}
          {myGoals[0]?.rejectionReason || 'Please review and resubmit.'}{' '}
          <span
            style={{ cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => setPage('goals')}
          >
            Fix now →
          </span>
        </div>
      )}
      {sheetStatus === 'Approved' && (
        <div style={S.alertBox('green', t)}>
          ✅ <strong>Goals Approved & Locked!</strong> You can now log quarterly
          achievements in Check-ins.
        </div>
      )}
      {sheetStatus === 'Draft' && myGoals.length > 0 && totalW !== 100 && (
        <div style={S.alertBox('yellow', t)}>
          ⚠️ Total weightage is {totalW}%. It must equal 100% before you can
          submit.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Goals by Thrust Area
          </div>
          {thrustData.length ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <PieChart data={thrustData} size={110} />
              <div>
                {thrustData.map((d) => (
                  <div
                    key={d.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      marginBottom: 4,
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 2,
                        background: d.color,
                      }}
                    />
                    <span style={{ fontSize: 12, color: t.muted }}>
                      {d.label} — {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ color: t.sub, fontSize: 13 }}>No goals added yet</div>
          )}
        </div>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Quarterly Check-in Status
          </div>
          <BarChart
            t={t}
            data={QUARTERS.map((q, i) => ({
              label: q,
              value: approved.length
                ? Math.round(
                    (approved.filter((g) =>
                      checkins.find(
                        (c) => c.goalId === g.id && c.q === q && c.actual
                      )
                    ).length /
                      approved.length) *
                      100
                  )
                : 0,
              color: ['#22d3ee', '#60a5fa', '#a78bfa', '#34d399'][i],
            }))}
            height={110}
          />
        </div>
      </div>

      <div style={S.card}>
        <div
          style={{
            ...S.row,
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <div style={{ fontWeight: 600, color: t.text }}>
            My Goals Overview
          </div>
          <button style={S.btn('primary')} onClick={() => setPage('goals')}>
            Manage Goals →
          </button>
        </div>
        {myGoals.length === 0 ? (
          <div
            style={{
              color: t.sub,
              textAlign: 'center',
              padding: 30,
              fontSize: 13,
            }}
          >
            No goals yet.{' '}
            <span
              style={{ color: t.accent, cursor: 'pointer' }}
              onClick={() => setPage('goals')}
            >
              Add your first goal →
            </span>
          </div>
        ) : (
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Goal</th>
                <th style={S.th}>Thrust Area</th>
                <th style={S.th}>Weightage</th>
                <th style={S.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {myGoals.map((g) => (
                <tr key={g.id}>
                  <td style={{ ...S.td, fontWeight: 500, color: t.text }}>
                    {g.title}
                  </td>
                  <td style={S.td}>{g.thrustArea}</td>
                  <td style={S.td}>{g.weightage}%</td>
                  <td style={S.td}>{statusBadge(g.status, t)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function EmpGoals({
  user,
  goals,
  setGoals,
  myGoals,
  totalW,
  sheetStatus,
  t,
  S,
}) {
  const locked = myGoals.some((g) => g.status === 'Approved');
  const isPending = sheetStatus === 'Pending Approval';
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    thrustArea: THRUST_AREAS[0],
    uom: UOM_TYPES[0],
    target: '',
    weightage: '',
  });
  const [errs, setErrs] = useState([]);
  const [msg, setMsg] = useState('');

  function validate() {
    const e = [];
    if (!form.title.trim()) e.push('Goal title is required');
    if (!form.target) e.push('Target value is required');
    const w = Number(form.weightage);
    if (!w || w < 10) e.push('Minimum weightage per goal is 10%');
    if (myGoals.length >= 8) e.push('Maximum 8 goals per employee allowed');
    if (totalW + w > 100)
      e.push(
        `Adding ${w}% would make total ${totalW + w}% — must not exceed 100%`
      );
    return e;
  }

  function addGoal() {
    const e = validate();
    if (e.length) {
      setErrs(e);
      return;
    }
    const g = {
      id: Date.now() + '',
      employeeId: user.id,
      managerId: user.managerId,
      title: form.title.trim(),
      description: form.description,
      thrustArea: form.thrustArea,
      uom: form.uom,
      target: form.target,
      weightage: Number(form.weightage),
      status: 'Draft',
      sheetStatus: 'Draft',
      shared: false,
    };
    setGoals([...goals, g]);
    setForm({
      title: '',
      description: '',
      thrustArea: THRUST_AREAS[0],
      uom: UOM_TYPES[0],
      target: '',
      weightage: '',
    });
    setErrs([]);
    setShowForm(false);
    setMsg('Goal added successfully!');
    setTimeout(() => setMsg(''), 2500);
  }

  function deleteGoal(id) {
    setGoals(goals.filter((g) => g.id !== id));
  }

  function submitForApproval() {
    if (totalW !== 100) {
      setErrs(['Total weightage must equal exactly 100% before submitting']);
      return;
    }
    if (myGoals.length === 0) {
      setErrs(['Add at least one goal before submitting']);
      return;
    }
    setGoals(
      goals.map((g) =>
        g.employeeId === user.id
          ? {
              ...g,
              status: 'Pending Approval',
              sheetStatus: 'Pending Approval',
            }
          : g
      )
    );
    setMsg('Goals submitted for manager approval! ✅');
    setErrs([]);
    setTimeout(() => setMsg(''), 3000);
  }

  const remaining = 100 - totalW;
  const canSubmit =
    totalW === 100 && myGoals.length > 0 && !locked && !isPending;

  return (
    <>
      <div style={S.pageTitle}>My Goals</div>
      <div style={S.pageSub}>FY 2026 · Create and manage your goal sheet</div>

      {/* Weightage tracker */}
      <div
        style={{
          ...S.card,
          borderColor:
            totalW === 100 ? t.green : totalW > 100 ? t.red : t.border,
        }}
      >
        <div
          style={{ ...S.row, justifyContent: 'space-between', marginBottom: 8 }}
        >
          <span style={{ fontWeight: 600, color: t.text }}>
            Weightage Tracker
          </span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: totalW === 100 ? t.green : totalW > 100 ? t.red : t.accent,
            }}
          >
            {totalW}% / 100%
          </span>
        </div>
        <div style={S.barWrap}>
          <div style={S.barFill(totalW, t)} />
        </div>
        <div
          style={{ ...S.row, justifyContent: 'space-between', marginTop: 8 }}
        >
          <span style={{ fontSize: 12, color: t.sub }}>
            Used: {totalW}% · Remaining: {Math.max(0, remaining)}% · Goals:{' '}
            {myGoals.length}/8
          </span>
          <span
            style={{
              fontSize: 12,
              color: totalW === 100 ? t.green : totalW > 100 ? t.red : t.yellow,
              fontWeight: 600,
            }}
          >
            {totalW === 100
              ? '✅ Ready to submit!'
              : totalW > 100
              ? '❌ Over limit!'
              : '⚠️ Not yet 100%'}
          </span>
        </div>
      </div>

      {msg && <div style={S.alertBox('green', t)}>{msg}</div>}
      {errs.length > 0 && (
        <div style={S.alertBox('red', t)}>
          {errs.map((e, i) => (
            <div key={i}>• {e}</div>
          ))}
        </div>
      )}

      <div style={{ ...S.row, marginBottom: 14 }}>
        {!locked && !isPending && (
          <button
            style={S.btn('primary')}
            onClick={() => {
              setShowForm(!showForm);
              setErrs([]);
            }}
          >
            + Add Goal
          </button>
        )}
        {canSubmit && (
          <button style={S.btn('success')} onClick={submitForApproval}>
            Submit for Approval ✓
          </button>
        )}
        {isPending && (
          <span style={S.badge('yellow', t)}>⏳ Awaiting manager approval</span>
        )}
        {locked && (
          <span style={S.badge('green', t)}>🔒 Goals Approved & Locked</span>
        )}
      </div>

      {showForm && (
        <div style={{ ...S.card, borderColor: t.accent, marginBottom: 14 }}>
          <div
            style={{
              fontWeight: 700,
              color: t.accent,
              marginBottom: 14,
              fontSize: 15,
            }}
          >
            Add New Goal
          </div>
          <div style={S.formGrid}>
            <div>
              <label style={S.label}>Goal Title *</label>
              <input
                style={S.input}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Increase monthly sales revenue"
              />
            </div>
            <div>
              <label style={S.label}>Thrust Area *</label>
              <select
                style={S.select}
                value={form.thrustArea}
                onChange={(e) =>
                  setForm({ ...form, thrustArea: e.target.value })
                }
              >
                {THRUST_AREAS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Unit of Measurement (UoM) *</label>
              <select
                style={S.select}
                value={form.uom}
                onChange={(e) => setForm({ ...form, uom: e.target.value })}
              >
                {UOM_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Target Value *</label>
              <input
                style={S.input}
                value={form.target}
                onChange={(e) => setForm({ ...form, target: e.target.value })}
                placeholder="e.g. 100"
              />
            </div>
            <div>
              <label style={S.label}>
                Weightage % *{' '}
                <span style={{ color: t.sub }}>
                  (min 10%, remaining: {Math.max(0, remaining)}%)
                </span>
              </label>
              <input
                style={{
                  ...S.input,
                  borderColor:
                    Number(form.weightage) < 10 && form.weightage
                      ? t.red
                      : t.border,
                }}
                type="number"
                min={10}
                max={100}
                value={form.weightage}
                onChange={(e) =>
                  setForm({ ...form, weightage: e.target.value })
                }
                placeholder="e.g. 30"
              />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={S.label}>Description</label>
              <textarea
                style={S.textarea}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe this goal and how it contributes to organisational objectives…"
              />
            </div>
          </div>
          <div style={{ ...S.row, marginTop: 14 }}>
            <button style={S.btn('primary')} onClick={addGoal}>
              Save Goal
            </button>
            <button
              style={S.btn('secondary')}
              onClick={() => {
                setShowForm(false);
                setErrs([]);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={S.card}>
        <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
          Goal Sheet
        </div>
        {myGoals.length === 0 ? (
          <div
            style={{
              color: t.sub,
              textAlign: 'center',
              padding: 40,
              fontSize: 13,
            }}
          >
            No goals added yet. Click "Add Goal" to begin.
          </div>
        ) : (
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Goal Title</th>
                <th style={S.th}>Thrust Area</th>
                <th style={S.th}>UoM</th>
                <th style={S.th}>Target</th>
                <th style={S.th}>Weightage</th>
                <th style={S.th}>Status</th>
                {!locked && !isPending && <th style={S.th}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {myGoals.map((g) => (
                <tr key={g.id}>
                  <td style={{ ...S.td, color: t.text, fontWeight: 500 }}>
                    {g.title}
                    {g.shared && (
                      <span
                        style={{
                          ...S.badge('cyan', t),
                          marginLeft: 6,
                          fontSize: 10,
                        }}
                      >
                        Shared
                      </span>
                    )}
                  </td>
                  <td style={S.td}>{g.thrustArea}</td>
                  <td style={S.td}>{g.uom}</td>
                  <td style={S.td}>{g.target}</td>
                  <td style={S.td}>
                    <strong style={{ color: t.accent }}>{g.weightage}%</strong>
                  </td>
                  <td style={S.td}>{statusBadge(g.status, t)}</td>
                  {!locked && !isPending && (
                    <td style={S.td}>
                      {!g.shared && (
                        <button
                          style={{
                            ...S.btn('danger'),
                            padding: '4px 10px',
                            fontSize: 11,
                          }}
                          onClick={() => deleteGoal(g.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function EmpCheckins({ user, myGoals, checkins, setCheckins, t, S }) {
  const [activeQ, setActiveQ] = useState('Q1');
  const approved = myGoals.filter((g) => g.status === 'Approved');

  function getActual(goalId, q) {
    return checkins.find((c) => c.goalId === goalId && c.q === q)?.actual || '';
  }
  function getStatus(goalId, q) {
    return (
      checkins.find((c) => c.goalId === goalId && c.q === q)?.status ||
      'Not Started'
    );
  }
  function update(goalId, q, field, val) {
    setCheckins((prev) => {
      const ex = prev.find((c) => c.goalId === goalId && c.q === q);
      if (ex)
        return prev.map((c) =>
          c.goalId === goalId && c.q === q ? { ...c, [field]: val } : c
        );
      return [
        ...prev,
        { goalId, q, actual: '', status: 'Not Started', [field]: val },
      ];
    });
  }

  return (
    <>
      <div style={S.pageTitle}>Quarterly Check-ins</div>
      <div style={S.pageSub}>
        Log your actual achievements against planned targets
      </div>
      <div
        style={{
          ...S.card,
          background: t.accentBg,
          borderColor: t.accent,
          marginBottom: 16,
        }}
      >
        <div style={{ fontSize: 13, color: t.text }}>
          📅 <strong>Check-in Schedule:</strong> Q1 opens July · Q2 opens
          October · Q3 opens January · Q4 opens March/April
        </div>
      </div>
      <div style={S.tabBar}>
        {QUARTERS.map((q) => (
          <button
            key={q}
            style={S.tab(activeQ === q, t)}
            onClick={() => setActiveQ(q)}
          >
            {q}{' '}
            <span style={{ fontSize: 10, opacity: 0.7 }}>
              ({QUARTER_WINDOWS[q]})
            </span>
          </button>
        ))}
      </div>
      {approved.length === 0 ? (
        <div
          style={{ ...S.card, color: t.sub, textAlign: 'center', padding: 40 }}
        >
          Goals must be approved by your manager before you can log check-ins.
        </div>
      ) : (
        <div style={S.card}>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Goal</th>
                <th style={S.th}>UoM</th>
                <th style={S.th}>Target</th>
                <th style={S.th}>Actual ({activeQ})</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Progress Score</th>
              </tr>
            </thead>
            <tbody>
              {approved.map((g) => {
                const actual = getActual(g.id, activeQ);
                const score = calcScore(g.uom, g.target, actual);
                return (
                  <tr key={g.id}>
                    <td style={{ ...S.td, color: t.text, fontWeight: 500 }}>
                      {g.title}
                    </td>
                    <td style={S.td}>{g.uom}</td>
                    <td style={S.td}>{g.target}</td>
                    <td style={S.td}>
                      <input
                        style={{ ...S.input, width: 110 }}
                        value={actual}
                        onChange={(e) =>
                          update(g.id, activeQ, 'actual', e.target.value)
                        }
                        placeholder="Enter actual"
                      />
                    </td>
                    <td style={S.td}>
                      <select
                        style={{ ...S.select, width: 150 }}
                        value={getStatus(g.id, activeQ)}
                        onChange={(e) =>
                          update(g.id, activeQ, 'status', e.target.value)
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td style={S.td}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <div style={{ ...S.barWrap, width: 70 }}>
                          <div style={S.barFill(score, t)} />
                        </div>
                        <strong
                          style={{
                            color:
                              score >= 80
                                ? t.green
                                : score >= 50
                                ? t.yellow
                                : t.red,
                          }}
                        >
                          {actual ? score + '%' : '—'}
                        </strong>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function EmpProgress({ user, myGoals, checkins, t, S }) {
  const approved = myGoals.filter((g) => g.status === 'Approved');
  const qProgress = QUARTERS.map((q) => ({
    label: q,
    value: approved.length
      ? Math.round(
          approved.reduce((s, g) => {
            const a =
              checkins.find((c) => c.goalId === g.id && c.q === q)?.actual ||
              '';
            return s + calcScore(g.uom, g.target, a);
          }, 0) / approved.length
        )
      : 0,
    color: ['#22d3ee', '#60a5fa', '#a78bfa', '#34d399'][QUARTERS.indexOf(q)],
  }));

  return (
    <>
      <div style={S.pageTitle}>My Progress</div>
      <div style={S.pageSub}>Visual overview of your goal achievement</div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16,
          marginBottom: 16,
        }}
      >
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Quarter-on-Quarter Progress
          </div>
          <BarChart data={qProgress} height={130} t={t} />
        </div>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Goals by Status
          </div>
          <PieChart
            size={130}
            data={[
              {
                label: 'Approved',
                value: myGoals.filter((g) => g.status === 'Approved').length,
                color: t.green,
              },
              {
                label: 'Pending',
                value: myGoals.filter((g) => g.status === 'Pending Approval')
                  .length,
                color: t.yellow,
              },
              {
                label: 'Draft',
                value: myGoals.filter((g) => g.status === 'Draft').length,
                color: t.muted,
              },
              {
                label: 'Rejected',
                value: myGoals.filter((g) => g.status === 'Rejected').length,
                color: t.red,
              },
            ].filter((d) => d.value > 0)}
          />
        </div>
      </div>
      <div style={S.card}>
        <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
          Goal-wise Progress Breakdown
        </div>
        {approved.length === 0 ? (
          <div style={{ color: t.sub }}>No approved goals yet.</div>
        ) : (
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Goal</th>
                <th style={S.th}>Target</th>
                {QUARTERS.map((q) => (
                  <th key={q} style={S.th}>
                    {q} Score
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {approved.map((g) => (
                <tr key={g.id}>
                  <td style={{ ...S.td, color: t.text, fontWeight: 500 }}>
                    {g.title}
                  </td>
                  <td style={S.td}>{g.target}</td>
                  {QUARTERS.map((q) => {
                    const a =
                      checkins.find((c) => c.goalId === g.id && c.q === q)
                        ?.actual || '';
                    const score = calcScore(g.uom, g.target, a);
                    return (
                      <td key={q} style={S.td}>
                        <strong
                          style={{
                            color: a
                              ? score >= 80
                                ? t.green
                                : score >= 50
                                ? t.yellow
                                : t.red
                              : t.sub,
                          }}
                        >
                          {a ? score + '%' : '—'}
                        </strong>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════
// MANAGER
// ════════════════════════════════════════════════════════════════
function ManagerApp({
  user,
  goals,
  setGoals,
  checkins,
  setCheckins,
  auditLog,
  setAuditLog,
  onLogout,
  theme,
  toggleTheme,
}) {
  const [page, setPage] = useState('dashboard');
  const t = theme === 'dark' ? DARK : LIGHT;
  const S = makeS(t);
  const myTeam = USERS.filter((u) => u.managerId === user.id);
  const teamGoals = goals.filter((g) =>
    myTeam.some((u) => u.id === g.employeeId)
  );
  const pending = [
    ...new Set(
      teamGoals
        .filter((g) => g.sheetStatus === 'Pending Approval')
        .map((g) => g.employeeId)
    ),
  ];
  const approved = [
    ...new Set(
      teamGoals
        .filter((g) => g.sheetStatus === 'Approved')
        .map((g) => g.employeeId)
    ),
  ];

  const nav = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'teamgoals', icon: '👥', label: 'Team Goals' },
    { key: 'checkins', icon: '📅', label: 'Team Check-ins' },
    { key: 'analytics', icon: '📈', label: 'Team Analytics' },
  ];

  return (
    <Shell
      user={user}
      onLogout={onLogout}
      nav={nav}
      activeNav={page}
      setActiveNav={setPage}
      theme={theme}
      toggleTheme={toggleTheme}
    >
      {page === 'dashboard' && (
        <>
          <div style={S.pageTitle}>Manager Dashboard</div>
          <div style={S.pageSub}>FY 2026 · Team overview</div>
          <div style={S.statGrid}>
            <div style={S.statCard}>
              <div style={S.statLabel}>Team Size</div>
              <div style={S.statVal}>{myTeam.length}</div>
            </div>
            <div style={S.statCard}>
              <div style={S.statLabel}>Pending Approvals</div>
              <div
                style={{
                  ...S.statVal,
                  color: pending.length > 0 ? t.yellow : t.green,
                }}
              >
                {pending.length}
              </div>
            </div>
            <div style={S.statCard}>
              <div style={S.statLabel}>Approved Sheets</div>
              <div style={S.statVal}>{approved.length}</div>
            </div>
            <div style={S.statCard}>
              <div style={S.statLabel}>Team Coverage</div>
              <div style={S.statVal}>
                {myTeam.length
                  ? Math.round((approved.length / myTeam.length) * 100)
                  : 0}
                %
              </div>
            </div>
          </div>
          <div
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}
          >
            <div style={S.card}>
              <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
                Team Submission Status
              </div>
              <PieChart
                size={110}
                data={[
                  { label: 'Approved', value: approved.length, color: t.green },
                  { label: 'Pending', value: pending.length, color: t.yellow },
                  {
                    label: 'Not Submitted',
                    value: myTeam.length - approved.length - pending.length,
                    color: t.muted,
                  },
                ].filter((d) => d.value > 0)}
              />
            </div>
            <div style={S.card}>
              <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
                Team Members
              </div>
              {myTeam.map((emp) => {
                const ss =
                  goals.filter((g) => g.employeeId === emp.id)[0]
                    ?.sheetStatus || 'Draft';
                const dotColor =
                  ss === 'Approved'
                    ? t.green
                    : ss === 'Pending Approval'
                    ? t.yellow
                    : t.muted;
                return (
                  <div
                    key={emp.id}
                    style={{
                      ...S.row,
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: `1px solid ${t.border}`,
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: dotColor,
                        }}
                      />
                      <span style={{ fontSize: 13, color: t.text }}>
                        {emp.name}
                      </span>
                    </div>
                    {statusBadge(ss, t)}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
      {page === 'teamgoals' && (
        <MgrTeamGoals
          user={user}
          goals={goals}
          setGoals={setGoals}
          myTeam={myTeam}
          auditLog={auditLog}
          setAuditLog={setAuditLog}
          t={t}
          S={S}
        />
      )}
      {page === 'checkins' && (
        <MgrCheckins
          user={user}
          goals={goals}
          myTeam={myTeam}
          checkins={checkins}
          setCheckins={setCheckins}
          t={t}
          S={S}
        />
      )}
      {page === 'analytics' && (
        <MgrAnalytics
          goals={goals}
          myTeam={myTeam}
          checkins={checkins}
          t={t}
          S={S}
        />
      )}
    </Shell>
  );
}

function MgrTeamGoals({
  user,
  goals,
  setGoals,
  myTeam,
  auditLog,
  setAuditLog,
  t,
  S,
}) {
  const [selEmp, setSelEmp] = useState(null);
  const [rejectId, setRejectId] = useState(null);
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');

  function empGoals(id) {
    return goals.filter((g) => g.employeeId === id);
  }
  function ss(id) {
    return empGoals(id)[0]?.sheetStatus || 'Draft';
  }

  function approve(empId) {
    setGoals(
      goals.map((g) =>
        g.employeeId === empId
          ? { ...g, status: 'Approved', sheetStatus: 'Approved' }
          : g
      )
    );
    setAuditLog((al) => [
      ...al,
      {
        id: Date.now() + '',
        time: new Date().toLocaleString(),
        employee: USERS.find((u) => u.id === empId)?.name,
        goal: 'All Goals',
        field: 'Status',
        oldVal: 'Pending Approval',
        newVal: 'Approved',
        by: user.name,
      },
    ]);
    setMsg('✅ Goals approved and locked!');
    setTimeout(() => setMsg(''), 2500);
  }
  function reject(empId) {
    if (!reason.trim()) return;
    setGoals(
      goals.map((g) =>
        g.employeeId === empId
          ? {
              ...g,
              status: 'Rejected',
              sheetStatus: 'Rejected',
              rejectionReason: reason,
            }
          : g
      )
    );
    setRejectId(null);
    setReason('');
    setMsg('Goals sent back for revision.');
    setTimeout(() => setMsg(''), 2500);
  }

  return (
    <>
      <div style={S.pageTitle}>Team Goals</div>
      <div style={S.pageSub}>Review and approve your team's goal sheets</div>
      {msg && <div style={S.alertBox('green', t)}>{msg}</div>}
      <div
        style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 16 }}
      >
        <div>
          {myTeam.map((emp) => (
            <div
              key={emp.id}
              style={{
                ...S.card,
                cursor: 'pointer',
                border: `1px solid ${selEmp === emp.id ? t.accent : t.border}`,
                marginBottom: 8,
                padding: '12px 16px',
              }}
              onClick={() => setSelEmp(emp.id)}
            >
              <div
                style={{
                  fontWeight: 600,
                  color: t.text,
                  fontSize: 13,
                  marginBottom: 4,
                }}
              >
                {emp.name}
              </div>
              <div style={{ fontSize: 11, color: t.sub, marginBottom: 6 }}>
                {emp.department}
              </div>
              {statusBadge(ss(emp.id), t)}
            </div>
          ))}
        </div>
        <div>
          {!selEmp ? (
            <div
              style={{
                ...S.card,
                color: t.sub,
                textAlign: 'center',
                padding: 60,
              }}
            >
              Select a team member
            </div>
          ) : (
            (() => {
              const emp = USERS.find((u) => u.id === selEmp);
              const egs = empGoals(selEmp);
              const s = ss(selEmp);
              const totalW = egs.reduce(
                (sum, g) => sum + Number(g.weightage || 0),
                0
              );
              return (
                <div style={S.card}>
                  <div
                    style={{
                      ...S.row,
                      justifyContent: 'space-between',
                      marginBottom: 16,
                    }}
                  >
                    <div>
                      <div
                        style={{ fontWeight: 700, color: t.text, fontSize: 17 }}
                      >
                        {emp?.name}
                      </div>
                      <div style={{ fontSize: 12, color: t.sub }}>
                        {emp?.department} · FY 2026
                      </div>
                    </div>
                    <div style={S.row}>
                      {statusBadge(s, t)}
                      <span
                        style={{
                          fontSize: 13,
                          color: totalW === 100 ? t.green : t.red,
                        }}
                      >
                        Total: {totalW}%
                      </span>
                    </div>
                  </div>
                  {egs.length === 0 ? (
                    <div style={{ color: t.sub }}>No goals submitted yet.</div>
                  ) : (
                    <table style={S.table}>
                      <thead>
                        <tr>
                          <th style={S.th}>Goal</th>
                          <th style={S.th}>Thrust Area</th>
                          <th style={S.th}>UoM</th>
                          <th style={S.th}>Target</th>
                          <th style={S.th}>Weightage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {egs.map((g) => (
                          <tr key={g.id}>
                            <td style={{ ...S.td, color: t.text }}>
                              {g.title}
                            </td>
                            <td style={S.td}>{g.thrustArea}</td>
                            <td style={S.td}>{g.uom}</td>
                            <td style={S.td}>{g.target}</td>
                            <td style={S.td}>{g.weightage}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  {s === 'Pending Approval' && (
                    <div
                      style={{
                        marginTop: 14,
                        display: 'flex',
                        gap: 10,
                        flexWrap: 'wrap',
                        alignItems: 'flex-start',
                      }}
                    >
                      <button
                        style={S.btn('success')}
                        onClick={() => approve(selEmp)}
                      >
                        ✓ Approve Goals
                      </button>
                      {rejectId === selEmp ? (
                        <div style={{ flex: 1 }}>
                          <textarea
                            style={{ ...S.textarea, marginBottom: 8 }}
                            placeholder="Reason for rejection…"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                          />
                          <div style={S.row}>
                            <button
                              style={S.btn('danger')}
                              onClick={() => reject(selEmp)}
                            >
                              Confirm Reject
                            </button>
                            <button
                              style={S.btn('secondary')}
                              onClick={() => setRejectId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          style={S.btn('danger')}
                          onClick={() => setRejectId(selEmp)}
                        >
                          ✕ Reject
                        </button>
                      )}
                    </div>
                  )}
                  {s === 'Approved' && (
                    <div
                      style={{ marginTop: 10, color: t.green, fontSize: 13 }}
                    >
                      🔒 Goals are approved and locked. Admin override required
                      to unlock.
                    </div>
                  )}
                  {s === 'Rejected' && (
                    <div style={{ marginTop: 10, color: t.red, fontSize: 13 }}>
                      Goals returned. Reason: {egs[0]?.rejectionReason}
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      </div>
    </>
  );
}

function MgrCheckins({ user, goals, myTeam, checkins, setCheckins, t, S }) {
  const [selEmp, setSelEmp] = useState(null);
  const [activeQ, setActiveQ] = useState('Q1');
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);

  function empGoals(id) {
    return goals.filter((g) => g.employeeId === id && g.status === 'Approved');
  }
  function getActual(gid, q) {
    return checkins.find((c) => c.goalId === gid && c.q === q)?.actual || '—';
  }
  function getStatus(gid, q) {
    return (
      checkins.find((c) => c.goalId === gid && c.q === q)?.status ||
      'Not Started'
    );
  }

  function save() {
    if (!comment.trim() || !selEmp) return;
    setComments((p) => [
      ...p,
      {
        empId: selEmp,
        q: activeQ,
        text: comment,
        by: user.name,
        time: new Date().toLocaleString(),
      },
    ]);
    setComment('');
  }

  return (
    <>
      <div style={S.pageTitle}>Team Check-ins</div>
      <div style={S.pageSub}>
        Review quarterly progress and add structured feedback
      </div>
      <div
        style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 16 }}
      >
        <div>
          {myTeam.map((emp) => (
            <div
              key={emp.id}
              style={{
                ...S.card,
                cursor: 'pointer',
                border: `1px solid ${selEmp === emp.id ? t.accent : t.border}`,
                marginBottom: 8,
                padding: '12px 16px',
              }}
              onClick={() => setSelEmp(emp.id)}
            >
              <div style={{ fontWeight: 600, color: t.text, fontSize: 13 }}>
                {emp.name}
              </div>
              <div style={{ fontSize: 11, color: t.sub, marginTop: 2 }}>
                {empGoals(emp.id).length} approved goals
              </div>
            </div>
          ))}
        </div>
        <div>
          {!selEmp ? (
            <div
              style={{
                ...S.card,
                color: t.sub,
                textAlign: 'center',
                padding: 60,
              }}
            >
              Select a team member
            </div>
          ) : (
            <div style={S.card}>
              <div
                style={{
                  fontWeight: 700,
                  color: t.text,
                  fontSize: 16,
                  marginBottom: 12,
                }}
              >
                {USERS.find((u) => u.id === selEmp)?.name} — Check-ins
              </div>
              <div style={S.tabBar}>
                {QUARTERS.map((q) => (
                  <button
                    key={q}
                    style={S.tab(activeQ === q, t)}
                    onClick={() => setActiveQ(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Goal</th>
                    <th style={S.th}>Target</th>
                    <th style={S.th}>Actual</th>
                    <th style={S.th}>Status</th>
                    <th style={S.th}>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {empGoals(selEmp).map((g) => {
                    const actual = getActual(g.id, activeQ);
                    const score =
                      actual === '—' ? 0 : calcScore(g.uom, g.target, actual);
                    return (
                      <tr key={g.id}>
                        <td style={{ ...S.td, color: t.text }}>{g.title}</td>
                        <td style={S.td}>{g.target}</td>
                        <td style={S.td}>{actual}</td>
                        <td style={S.td}>
                          <span
                            style={S.badge(
                              getStatus(g.id, activeQ) === 'Completed'
                                ? 'green'
                                : getStatus(g.id, activeQ) === 'On Track'
                                ? 'blue'
                                : 'grey',
                              t
                            )}
                          >
                            {getStatus(g.id, activeQ)}
                          </span>
                        </td>
                        <td style={S.td}>
                          <strong
                            style={{
                              color:
                                actual === '—'
                                  ? t.sub
                                  : score >= 80
                                  ? t.green
                                  : score >= 50
                                  ? t.yellow
                                  : t.red,
                            }}
                          >
                            {actual === '—' ? '—' : score + '%'}
                          </strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div style={S.divider} />
              <div style={{ fontWeight: 600, color: t.text, marginBottom: 8 }}>
                Check-in Comment — {activeQ}
              </div>
              {comments
                .filter((c) => c.empId === selEmp && c.q === activeQ)
                .map((c, i) => (
                  <div
                    key={i}
                    style={{
                      background: t.input,
                      borderRadius: 8,
                      padding: '10px 14px',
                      marginBottom: 8,
                      border: `1px solid ${t.border}`,
                    }}
                  >
                    <div style={{ fontSize: 13, color: t.text }}>{c.text}</div>
                    <div style={{ fontSize: 11, color: t.sub, marginTop: 4 }}>
                      {c.by} · {c.time}
                    </div>
                  </div>
                ))}
              <textarea
                style={{ ...S.textarea, marginBottom: 8 }}
                placeholder="Add a structured check-in comment to document the discussion…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button style={S.btn('primary')} onClick={save}>
                Save Comment
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function MgrAnalytics({ goals, myTeam, checkins, t, S }) {
  const approvedByEmp = myTeam.map((emp) => ({
    label: emp.name.split(' ')[0],
    value: (() => {
      const ag = goals.filter(
        (g) => g.employeeId === emp.id && g.status === 'Approved'
      );
      if (!ag.length) return 0;
      return Math.round(
        ag.reduce((s, g) => {
          const acts = QUARTERS.map(
            (q) =>
              checkins.find((c) => c.goalId === g.id && c.q === q)?.actual || ''
          ).filter(Boolean);
          return (
            s +
            (acts.length
              ? calcScore(g.uom, g.target, acts[acts.length - 1])
              : 0)
          );
        }, 0) / ag.length
      );
    })(),
    color: ['#22d3ee', '#60a5fa', '#a78bfa', '#34d399', '#f59e0b'][
      myTeam.indexOf(emp) % 5
    ],
  }));

  return (
    <>
      <div style={S.pageTitle}>Team Analytics</div>
      <div style={S.pageSub}>Quarter-on-quarter performance overview</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Team Progress by Employee
          </div>
          <BarChart data={approvedByEmp} height={140} t={t} />
        </div>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Goals by Thrust Area (Team)
          </div>
          <PieChart
            size={130}
            data={THRUST_AREAS.map((ta, i) => ({
              label: ta.slice(0, 5),
              value: goals.filter(
                (g) =>
                  myTeam.some((u) => u.id === g.employeeId) &&
                  g.thrustArea === ta
              ).length,
              color: [
                '#22d3ee',
                '#60a5fa',
                '#a78bfa',
                '#34d399',
                '#f59e0b',
                '#f87171',
              ][i],
            })).filter((d) => d.value > 0)}
          />
        </div>
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════
// ADMIN
// ════════════════════════════════════════════════════════════════
function AdminApp({
  user,
  goals,
  setGoals,
  checkins,
  auditLog,
  setAuditLog,
  onLogout,
  theme,
  toggleTheme,
}) {
  const [page, setPage] = useState('dashboard');
  const t = theme === 'dark' ? DARK : LIGHT;
  const S = makeS(t);
  const nav = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'completion', icon: '✅', label: 'Completion Table' },
    { key: 'audit', icon: '📋', label: 'Audit Log' },
    { key: 'shared', icon: '🔗', label: 'Shared Goals' },
    { key: 'analytics', icon: '📈', label: 'Analytics' },
  ];
  return (
    <Shell
      user={user}
      onLogout={onLogout}
      nav={nav}
      activeNav={page}
      setActiveNav={setPage}
      theme={theme}
      toggleTheme={toggleTheme}
    >
      {page === 'dashboard' && (
        <AdminDash goals={goals} checkins={checkins} t={t} S={S} />
      )}
      {page === 'completion' && (
        <AdminCompletion
          goals={goals}
          setGoals={setGoals}
          checkins={checkins}
          auditLog={auditLog}
          setAuditLog={setAuditLog}
          adminUser={user}
          t={t}
          S={S}
        />
      )}
      {page === 'audit' && <AdminAudit auditLog={auditLog} t={t} S={S} />}
      {page === 'shared' && (
        <AdminShared goals={goals} setGoals={setGoals} t={t} S={S} />
      )}
      {page === 'analytics' && (
        <AdminAnalytics goals={goals} checkins={checkins} t={t} S={S} />
      )}
    </Shell>
  );
}

function AdminDash({ goals, checkins, t, S }) {
  const employees = USERS.filter((u) => u.role === 'employee');
  const submitted = employees.filter((e) =>
    goals.some((g) => g.employeeId === e.id && g.sheetStatus !== 'Draft')
  );
  const approved = employees.filter((e) =>
    goals.some((g) => g.employeeId === e.id && g.sheetStatus === 'Approved')
  );
  return (
    <>
      <div style={S.pageTitle}>Admin Dashboard</div>
      <div style={S.pageSub}>FY 2026 · Organisation-wide overview</div>
      <div style={S.statGrid}>
        <div style={S.statCard}>
          <div style={S.statLabel}>Total Employees</div>
          <div style={S.statVal}>{employees.length}</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Goals Submitted</div>
          <div style={S.statVal}>
            {employees.length
              ? Math.round((submitted.length / employees.length) * 100)
              : 0}
            %
          </div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Goals Approved</div>
          <div style={S.statVal}>
            {employees.length
              ? Math.round((approved.length / employees.length) * 100)
              : 0}
            %
          </div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Total Goals</div>
          <div style={S.statVal}>
            {
              goals.filter((g) => employees.some((e) => e.id === g.employeeId))
                .length
            }
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Submission vs Approval
          </div>
          <BarChart
            t={t}
            data={[
              { label: 'Employees', value: employees.length, color: t.muted },
              { label: 'Submitted', value: submitted.length, color: t.blue },
              { label: 'Approved', value: approved.length, color: t.green },
            ]}
            height={120}
          />
        </div>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Goals by Thrust Area
          </div>
          <PieChart
            size={120}
            data={THRUST_AREAS.map((ta, i) => ({
              label: ta.slice(0, 4),
              value: goals.filter(
                (g) =>
                  g.thrustArea === ta &&
                  employees.some((e) => e.id === g.employeeId)
              ).length,
              color: [
                '#22d3ee',
                '#60a5fa',
                '#a78bfa',
                '#34d399',
                '#f59e0b',
                '#f87171',
              ][i],
            })).filter((d) => d.value > 0)}
          />
        </div>
      </div>
    </>
  );
}

function AdminCompletion({
  goals,
  setGoals,
  checkins,
  auditLog,
  setAuditLog,
  adminUser,
  t,
  S,
}) {
  const employees = USERS.filter((u) => u.role === 'employee');

  function hasQ(empId, q) {
    const ag = goals.filter(
      (g) => g.employeeId === empId && g.status === 'Approved'
    );
    return (
      ag.length > 0 &&
      ag.some((g) =>
        checkins.find((c) => c.goalId === g.id && c.q === q && c.actual)
      )
    );
  }
  function unlock(empId) {
    const emp = USERS.find((u) => u.id === empId);
    setGoals(
      goals.map((g) =>
        g.employeeId === empId
          ? { ...g, status: 'Draft', sheetStatus: 'Draft' }
          : g
      )
    );
    setAuditLog((al) => [
      ...al,
      {
        id: Date.now() + '',
        time: new Date().toLocaleString(),
        employee: emp?.name,
        goal: 'All Goals',
        field: 'Lock Status',
        oldVal: 'Approved',
        newVal: 'Unlocked',
        by: adminUser.name,
      },
    ]);
  }
  function exportCSV() {
    const rows = [
      [
        'Employee',
        'Email',
        'Department',
        'Goal Title',
        'Thrust Area',
        'UoM',
        'Target',
        'Q1',
        'Q2',
        'Q3',
        'Q4',
        'Progress Score',
        'Status',
      ],
    ];
    employees.forEach((e) => {
      goals
        .filter((g) => g.employeeId === e.id)
        .forEach((g) => {
          const act = (q) =>
            checkins.find((c) => c.goalId === g.id && c.q === q)?.actual || '';
          const lastAct =
            [act('Q4'), act('Q3'), act('Q2'), act('Q1')].find((a) => a) || '';
          const score = lastAct
            ? calcScore(g.uom, g.target, lastAct) + '%'
            : '0%';
          rows.push([
            e.name,
            e.email,
            e.department,
            g.title,
            g.thrustArea,
            g.uom,
            g.target,
            act('Q1'),
            act('Q2'),
            act('Q3'),
            act('Q4'),
            score,
            g.status,
          ]);
        });
    });
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'GoalPortal_Achievement_Report.csv';
    a.click();
  }

  return (
    <>
      <div
        style={{
          ...S.row,
          justifyContent: 'space-between',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <div style={S.pageTitle}>Completion Table</div>
          <div style={S.pageSub}>Real-time check-in completion status</div>
        </div>
        <button style={S.btn('primary')} onClick={exportCSV}>
          ⬇ Export CSV Report
        </button>
      </div>
      <div style={S.card}>
        <table style={S.table}>
          <thead>
            <tr>
              <th style={S.th}>Employee</th>
              <th style={S.th}>Dept</th>
              <th style={S.th}>Submitted</th>
              <th style={S.th}>Approved</th>
              {QUARTERS.map((q) => (
                <th key={q} style={S.th}>
                  {q}
                </th>
              ))}
              <th style={S.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => {
              const ss =
                goals.filter((g) => g.employeeId === e.id)[0]?.sheetStatus ||
                'Draft';
              const isApproved = ss === 'Approved';
              return (
                <tr key={e.id}>
                  <td style={{ ...S.td, color: t.text, fontWeight: 500 }}>
                    {e.name}
                    <div style={{ fontSize: 11, color: t.sub }}>{e.email}</div>
                  </td>
                  <td style={S.td}>{e.department}</td>
                  <td style={S.td}>{tick(ss !== 'Draft')}</td>
                  <td style={S.td}>{tick(isApproved)}</td>
                  {QUARTERS.map((q) => (
                    <td key={q} style={S.td}>
                      {tick(hasQ(e.id, q))}
                    </td>
                  ))}
                  <td style={S.td}>
                    {isApproved && (
                      <button
                        style={{
                          ...S.btn('secondary'),
                          padding: '4px 10px',
                          fontSize: 11,
                        }}
                        onClick={() => unlock(e.id)}
                      >
                        🔓 Unlock
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function AdminAudit({ auditLog, t, S }) {
  return (
    <>
      <div style={S.pageTitle}>Audit Log</div>
      <div style={S.pageSub}>All changes made to goals after the lock date</div>
      <div style={S.card}>
        {auditLog.length === 0 ? (
          <div style={{ color: t.sub, textAlign: 'center', padding: 40 }}>
            No audit entries yet. Approvals and unlocks will appear here
            automatically.
          </div>
        ) : (
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Timestamp</th>
                <th style={S.th}>Employee</th>
                <th style={S.th}>Goal</th>
                <th style={S.th}>Field</th>
                <th style={S.th}>Old Value</th>
                <th style={S.th}>New Value</th>
                <th style={S.th}>Changed By</th>
              </tr>
            </thead>
            <tbody>
              {[...auditLog].reverse().map((l) => (
                <tr key={l.id}>
                  <td style={S.td}>{l.time}</td>
                  <td style={{ ...S.td, color: t.text }}>{l.employee}</td>
                  <td style={S.td}>{l.goal}</td>
                  <td style={S.td}>{l.field}</td>
                  <td style={S.td}>
                    <span style={S.badge('red', t)}>{l.oldVal}</span>
                  </td>
                  <td style={S.td}>
                    <span style={S.badge('green', t)}>{l.newVal}</span>
                  </td>
                  <td style={{ ...S.td, color: t.accent }}>{l.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function AdminShared({ goals, setGoals, t, S }) {
  const employees = USERS.filter((u) => u.role === 'employee');
  const [form, setForm] = useState({
    title: '',
    target: '',
    thrustArea: THRUST_AREAS[0],
    uom: UOM_TYPES[0],
    selEmps: [],
  });
  const [msg, setMsg] = useState('');

  function toggleEmp(id) {
    setForm((f) => ({
      ...f,
      selEmps: f.selEmps.includes(id)
        ? f.selEmps.filter((e) => e !== id)
        : [...f.selEmps, id],
    }));
  }

  function push() {
    if (!form.title.trim() || !form.target || !form.selEmps.length) {
      setMsg('⚠️ Fill all fields and select at least one employee');
      return;
    }
    const newGoals = form.selEmps.map((empId) => ({
      id: Date.now() + '_' + empId,
      employeeId: empId,
      managerId: USERS.find((u) => u.id === empId)?.managerId,
      title: form.title,
      description: 'Shared goal pushed by Admin',
      thrustArea: form.thrustArea,
      uom: form.uom,
      target: form.target,
      weightage: 10,
      status: 'Draft',
      sheetStatus: 'Draft',
      shared: true,
    }));
    setGoals([...goals, ...newGoals]);
    setMsg(
      `✅ Shared goal pushed to ${form.selEmps.length} employee(s). Recipients may only adjust weightage.`
    );
    setForm({
      title: '',
      target: '',
      thrustArea: THRUST_AREAS[0],
      uom: UOM_TYPES[0],
      selEmps: [],
    });
    setTimeout(() => setMsg(''), 4000);
  }

  return (
    <>
      <div style={S.pageTitle}>Shared Goals</div>
      <div style={S.pageSub}>
        Push a departmental KPI to multiple employees — they can only adjust
        weightage
      </div>
      {msg && (
        <div style={S.alertBox(msg.startsWith('✅') ? 'green' : 'yellow', t)}>
          {msg}
        </div>
      )}
      <div style={S.card}>
        <div style={S.formGrid}>
          <div>
            <label style={S.label}>
              Goal Title (read-only for recipients) *
            </label>
            <input
              style={S.input}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Reduce operational costs by 10%"
            />
          </div>
          <div>
            <label style={S.label}>Target (read-only for recipients) *</label>
            <input
              style={S.input}
              value={form.target}
              onChange={(e) => setForm({ ...form, target: e.target.value })}
              placeholder="e.g. 10"
            />
          </div>
          <div>
            <label style={S.label}>Thrust Area</label>
            <select
              style={S.select}
              value={form.thrustArea}
              onChange={(e) => setForm({ ...form, thrustArea: e.target.value })}
            >
              {THRUST_AREAS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={S.label}>UoM</label>
            <select
              style={S.select}
              value={form.uom}
              onChange={(e) => setForm({ ...form, uom: e.target.value })}
            >
              {UOM_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <label style={S.label}>Select Employees *</label>
          <div
            style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}
          >
            {employees.map((e) => (
              <div
                key={e.id}
                onClick={() => toggleEmp(e.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  border: `1px solid ${
                    form.selEmps.includes(e.id) ? t.accent : t.border
                  }`,
                  background: form.selEmps.includes(e.id) ? t.accentBg : t.card,
                  transition: 'all 0.15s',
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    color: form.selEmps.includes(e.id) ? t.accent : t.text,
                    fontWeight: 500,
                  }}
                >
                  {e.name}
                </div>
                <div style={{ fontSize: 11, color: t.sub }}>{e.department}</div>
              </div>
            ))}
          </div>
        </div>
        <button style={{ ...S.btn('primary'), marginTop: 16 }} onClick={push}>
          Push Shared Goal →
        </button>
      </div>
    </>
  );
}

function AdminAnalytics({ goals, checkins, t, S }) {
  const employees = USERS.filter((u) => u.role === 'employee');
  const qTrend = QUARTERS.map((q, i) => ({
    label: q,
    value: Math.round(
      employees.reduce((s, e) => {
        const ag = goals.filter(
          (g) => g.employeeId === e.id && g.status === 'Approved'
        );
        if (!ag.length) return s;
        return (
          s +
          ag.reduce((gs, g) => {
            const a =
              checkins.find((c) => c.goalId === g.id && c.q === q)?.actual ||
              '';
            return gs + calcScore(g.uom, g.target, a);
          }, 0) /
            ag.length
        );
      }, 0) / Math.max(1, employees.length)
    ),
    color: ['#22d3ee', '#60a5fa', '#a78bfa', '#34d399'][i],
  }));

  return (
    <>
      <div style={S.pageTitle}>Organisation Analytics</div>
      <div style={S.pageSub}>
        Quarter-on-quarter trends and distribution insights
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Org-Wide QoQ Progress Trend
          </div>
          <BarChart data={qTrend} height={140} t={t} />
        </div>
        <div style={S.card}>
          <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
            Goal Distribution by UoM
          </div>
          <PieChart
            size={130}
            data={UOM_TYPES.map((u, i) => ({
              label: u.split(' ')[0],
              value: goals.filter(
                (g) =>
                  g.uom === u && employees.some((e) => e.id === g.employeeId)
              ).length,
              color: [
                '#22d3ee',
                '#60a5fa',
                '#a78bfa',
                '#34d399',
                '#f59e0b',
                '#f87171',
              ][i],
            })).filter((d) => d.value > 0)}
          />
        </div>
      </div>
      <div style={S.card}>
        <div style={{ fontWeight: 600, color: t.text, marginBottom: 14 }}>
          Employee Progress Heatmap
        </div>
        <table style={S.table}>
          <thead>
            <tr>
              <th style={S.th}>Employee</th>
              <th style={S.th}>Dept</th>
              {QUARTERS.map((q) => (
                <th key={q} style={S.th}>
                  {q} Avg Score
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => {
              const ag = goals.filter(
                (g) => g.employeeId === e.id && g.status === 'Approved'
              );
              return (
                <tr key={e.id}>
                  <td style={{ ...S.td, color: t.text, fontWeight: 500 }}>
                    {e.name}
                  </td>
                  <td style={S.td}>{e.department}</td>
                  {QUARTERS.map((q) => {
                    const avg = ag.length
                      ? Math.round(
                          ag.reduce((s, g) => {
                            const a =
                              checkins.find(
                                (c) => c.goalId === g.id && c.q === q
                              )?.actual || '';
                            return s + calcScore(g.uom, g.target, a);
                          }, 0) / ag.length
                        )
                      : 0;
                    const hasData = ag.some((g) =>
                      checkins.find(
                        (c) => c.goalId === g.id && c.q === q && c.actual
                      )
                    );
                    return (
                      <td key={q} style={S.td}>
                        {hasData ? (
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 10px',
                              borderRadius: 6,
                              background:
                                avg >= 80
                                  ? t.greenBg
                                  : avg >= 50
                                  ? t.yellowBg
                                  : t.redBg,
                              color:
                                avg >= 80
                                  ? t.green
                                  : avg >= 50
                                  ? t.yellow
                                  : t.red,
                              fontWeight: 700,
                            }}
                          >
                            {avg}%
                          </span>
                        ) : (
                          <span style={{ color: t.sub }}>—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════
// ROOT
// ════════════════════════════════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);
  const [goals, setGoals] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [theme, setTheme] = useState('dark');

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  const shared = {
    goals,
    setGoals,
    checkins,
    setCheckins,
    auditLog,
    setAuditLog,
    onLogout: () => setUser(null),
    theme,
    toggleTheme,
  };

  useEffect(() => {
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.background = theme === 'dark' ? '#0f1117' : '#f8fafc';
  }, [theme]);

  if (!user)
    return (
      <LoginPage onLogin={setUser} theme={theme} toggleTheme={toggleTheme} />
    );
  if (user.role === 'employee') return <EmployeeApp user={user} {...shared} />;
  if (user.role === 'manager') return <ManagerApp user={user} {...shared} />;
  if (user.role === 'admin') return <AdminApp user={user} {...shared} />;
}
