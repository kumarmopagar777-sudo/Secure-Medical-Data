import React, { useState } from 'react';
import { Bell, Menu, Search, X, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/* ── Light-blue theme tokens (single theme, no dark mode) ── */
const T = {
  pageBg:      '#f0f7ff',   /* very light blue page background */
  sideBg:      '#ffffff',   /* white sidebar */
  sideAccent:  '#1d6fdb',   /* active nav highlight */
  sideActiveBg:'#e8f0fe',   /* active nav bg */
  topBg:       '#ffffff',
  border:      '#d0e3fa',   /* light blue border */
  textMain:    '#0d1b2a',   /* near-black text */
  textSub:     '#4a6282',   /* muted blue-grey */
  textActive:  '#1d6fdb',   /* blue for active items */
  inputBg:     '#f0f7ff',
  hoverBg:     '#e8f0fe',
  avatarDocBg: '#d1fae5',
  avatarDocTxt:'#065f46',
  avatarPatBg: '#dbeafe',
  avatarPatTxt:'#1e40af',
  contentBg:   '#f0f7ff',
};

export default function DashboardLayout({
  children, role, profile, activeTab, setActiveTab, navigationItems,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const roleLabel = role === 'doctor' ? 'Doctor' : 'Patient';
  const initials  = (profile?.fullName || 'U').charAt(0).toUpperCase();
  const avatarBg  = role === 'doctor' ? T.avatarDocBg : T.avatarPatBg;
  const avatarTxt = role === 'doctor' ? T.avatarDocTxt : T.avatarPatTxt;

  return (
    <div style={{ display:'flex', height:'100vh', width:'100vw', overflow:'hidden', background: T.pageBg, fontFamily:"'Inter',sans-serif", color: T.textMain }}>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div onClick={() => setMobileOpen(false)}
          style={{ position:'fixed', inset:0, zIndex:40, background:'rgba(0,0,0,0.3)' }} />
      )}

      {/* ══════════ SIDEBAR ══════════ */}
      <aside style={{
        width:240, minWidth:240, flexShrink:0,
        display:'flex', flexDirection:'column',
        background: T.sideBg,
        borderRight:`1px solid ${T.border}`,
        height:'100vh', zIndex:50,
      }}>
        {/* Logo */}
        <div style={{ height:56, display:'flex', alignItems:'center', gap:10, padding:'0 18px', borderBottom:`1px solid ${T.border}`, flexShrink:0 }}>
          <div style={{ width:30, height:30, borderRadius:8, background:'#1d6fdb', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width:15, height:15 }}>
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <span style={{ fontSize:16, fontWeight:700, color: T.textMain, letterSpacing:'-0.3px' }}>MedChain</span>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, overflowY:'auto', padding:'14px 10px', display:'flex', flexDirection:'column', gap:2 }}>
          <span style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.12em', color: T.textSub, padding:'0 8px', marginBottom:8, display:'block' }}>
            {roleLabel} Menu
          </span>
          {navigationItems.map(item => {
            const Icon   = item.icon;
            const active = activeTab === item.id;
            return (
              <button key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileOpen(false); }}
                style={{
                  display:'flex', alignItems:'center', gap:10,
                  width:'100%', padding:'9px 12px', borderRadius:8,
                  border:'none', cursor:'pointer', fontSize:13, textAlign:'left',
                  fontWeight: active ? 600 : 500,
                  background: active ? T.sideActiveBg : 'transparent',
                  color: active ? T.textActive : T.textSub,
                  transition:'background 0.12s',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = T.hoverBg; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                <Icon style={{ width:15, height:15, flexShrink:0, color: active ? T.textActive : T.textSub }} />
                <span style={{ flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.label}</span>
                {active && <ChevronRight style={{ width:12, height:12, opacity:0.4, flexShrink:0 }} />}
              </button>
            );
          })}
        </nav>

        {/* Profile footer */}
        <div style={{ padding:'12px 10px', borderTop:`1px solid ${T.border}`, flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10, background: T.inputBg, border:`1px solid ${T.border}` }}>
            <div style={{ width:32, height:32, borderRadius:'50%', background: avatarBg, color: avatarTxt, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, flexShrink:0 }}>
              {initials}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ fontSize:13, fontWeight:600, color: T.textMain, margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{profile?.fullName || 'User'}</p>
              <p style={{ fontSize:11, color: T.textSub, margin:0 }}>{roleLabel}</p>
            </div>
            <button onClick={() => navigate('/')} title="Logout"
              style={{ flexShrink:0, background:'none', border:'none', cursor:'pointer', color: T.textSub, padding:4, borderRadius:6 }}
              onMouseEnter={e => e.currentTarget.style.color='#dc2626'}
              onMouseLeave={e => e.currentTarget.style.color = T.textSub}
            >
              <LogOut style={{ width:14, height:14 }} />
            </button>
          </div>
        </div>
      </aside>

      {/* ══════════ MAIN AREA ══════════ */}
      <div style={{ display:'flex', flexDirection:'column', flex:1, minWidth:0, overflow:'hidden' }}>

        {/* ── TOP NAVBAR (single horizontal row) ── */}
        <header style={{
          height:56, flexShrink:0,
          display:'flex', flexDirection:'row', alignItems:'center',
          padding:'0 20px', gap:12,
          background: T.topBg,
          borderBottom:`1px solid ${T.border}`,
          boxShadow:'0 1px 4px rgba(29,111,219,0.07)',
        }}>
          {/* Page title */}
          <span style={{ fontSize:14, fontWeight:600, color: T.textMain, whiteSpace:'nowrap' }}>
            {roleLabel} Dashboard
          </span>

          {/* Search */}
          <div style={{ position:'relative', flex:1, maxWidth:300, marginLeft:8 }}>
            <Search style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', width:13, height:13, color: T.textSub, pointerEvents:'none' }} />
            <input type="text"
              placeholder={`Search ${roleLabel === 'Doctor' ? 'patients, records' : 'records, doctors'}…`}
              style={{
                width:'100%', paddingLeft:30, paddingRight:10, paddingTop:7, paddingBottom:7,
                fontSize:12, borderRadius:8, border:`1px solid ${T.border}`,
                background: T.inputBg, color: T.textMain, outline:'none', boxSizing:'border-box',
                fontFamily:'inherit',
              }}
            />
          </div>

          {/* Spacer */}
          <div style={{ flex:1 }} />

          {/* ── Right icons — always horizontal ── */}
          <div style={{ display:'flex', flexDirection:'row', alignItems:'center', gap:6, flexShrink:0 }}>

            {/* Bell */}
            <button style={{ display:'flex', alignItems:'center', justifyContent:'center', width:34, height:34, borderRadius:8, border:'none', cursor:'pointer', background:'transparent', color: T.textSub, position:'relative' }}
              onMouseEnter={e => e.currentTarget.style.background = T.hoverBg}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Bell style={{ width:16, height:16 }} />
              <span style={{ position:'absolute', top:7, right:7, width:7, height:7, borderRadius:'50%', background:'#ef4444', border:'2px solid white' }} />
            </button>

            {/* Divider */}
            <div style={{ width:1, height:20, background: T.border, margin:'0 4px' }} />

            {/* Avatar + name */}
            <div style={{ display:'flex', flexDirection:'row', alignItems:'center', gap:8 }}>
              <div style={{ width:30, height:30, borderRadius:'50%', background: avatarBg, color: avatarTxt, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, flexShrink:0 }}>
                {initials}
              </div>
              <div style={{ lineHeight:1.3 }}>
                <p style={{ fontSize:12, fontWeight:600, color: T.textMain, margin:0, whiteSpace:'nowrap' }}>{profile?.fullName || 'User'}</p>
                <p style={{ fontSize:10, color: T.textSub, margin:0 }}>{roleLabel}</p>
              </div>
            </div>

            {/* Logout */}
            <button onClick={() => navigate('/')} title="Logout"
              style={{ display:'flex', alignItems:'center', justifyContent:'center', width:34, height:34, borderRadius:8, border:'none', cursor:'pointer', background:'transparent', color: T.textSub }}
              onMouseEnter={e => { e.currentTarget.style.background='#fee2e2'; e.currentTarget.style.color='#dc2626'; }}
              onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color= T.textSub; }}
            >
              <LogOut style={{ width:15, height:15 }} />
            </button>
          </div>
        </header>

        {/* ── Page content ── */}
        <main style={{ flex:1, overflowY:'auto', padding:28, background: T.contentBg }}>
          <div style={{ maxWidth:1100, margin:'0 auto' }}>
            {React.Children.map(children, child =>
              React.isValidElement(child) ? React.cloneElement(child, { darkMode: false }) : child
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
