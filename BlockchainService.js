import React, { useState } from 'react';
import { Search, FileText, Activity, Users, FileSearch, List, CheckCircle, XCircle, ShieldAlert } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';

/* ── Light-blue theme tokens ── */
const T = {
  card:       { background:'#ffffff', border:'1px solid #d0e3fa', borderRadius:14, boxShadow:'0 1px 4px rgba(29,111,219,0.06)', overflow:'hidden' },
  thead:      { borderBottom:'1px solid #d0e3fa', background:'#f0f7ff' },
  thTd:       { padding:'10px 20px', textAlign:'left', fontSize:13 },
  th:         { fontWeight:600, color:'#4a6282' },
  td:         { color:'#0d1b2a' },
  tdMuted:    { color:'#4a6282' },
  trHover:    '#f5f9ff',
  badge: {
    blue:     { background:'#dbeafe', color:'#1e40af', borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, display:'inline-block' },
    green:    { background:'#d1fae5', color:'#065f46', borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, display:'inline-block' },
    amber:    { background:'#fef3c7', color:'#92400e', borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, display:'inline-block' },
    red:      { background:'#fee2e2', color:'#991b1b', borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, display:'inline-block' },
    purple:   { background:'#ede9fe', color:'#5b21b6', borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, display:'inline-block' },
    gray:     { background:'#f1f5f9', color:'#475569', borderRadius:99, padding:'2px 10px', fontSize:11, fontWeight:600, display:'inline-block' },
  },
  btn: {
    primary:  { background:'#1d6fdb', color:'#fff', border:'none', borderRadius:7, padding:'6px 14px', fontSize:12, fontWeight:600, cursor:'pointer' },
    success:  { background:'#059669', color:'#fff', border:'none', borderRadius:7, padding:'6px 14px', fontSize:12, fontWeight:600, cursor:'pointer' },
    danger:   { background:'#fee2e2', color:'#991b1b', border:'1px solid #fca5a5', borderRadius:7, padding:'6px 14px', fontSize:12, fontWeight:600, cursor:'pointer' },
  },
};

const statusBadge = (status) => {
  if (status === 'Pending')  return T.badge.amber;
  if (status === 'Approved') return T.badge.green;
  if (status === 'Rejected') return T.badge.red;
  return T.badge.gray;
};

export default function DoctorDashboard({ address, profile }) {
  const [activeTab, setActiveTab] = useState('overview');

  const [patients] = useState([
    { id:'0x123...abc', name:'Alice Johnson',  age:34, condition:'Hypertension',    lastVisit:'2026-03-12', access:true  },
    { id:'0x456...def', name:'Bob Smith',       age:58, condition:'Type 2 Diabetes', lastVisit:'2026-02-05', access:false },
    { id:'0x789...ghi', name:'Charlie Brown',   age:45, condition:'Asthma',          lastVisit:'2026-04-01', access:false },
    { id:'0xabc...123', name:'Diana Prince',    age:29, condition:'Migraine',        lastVisit:'2026-04-18', access:true  },
    { id:'0xdef...456', name:'Edward Norton',   age:63, condition:'Arthritis',       lastVisit:'2026-01-30', access:false },
  ]);

  const [requests, setRequests] = useState([
    { id:1, patientName:'Charlie Brown', patientId:'0x789...ghi', status:'Pending',  date:'2026-04-10' },
    { id:2, patientName:'Bob Smith',     patientId:'0x456...def', status:'Rejected', date:'2026-03-25' },
    { id:3, patientName:'Edward Norton', patientId:'0xdef...456', status:'Pending',  date:'2026-04-28' },
    { id:4, patientName:'Diana Prince',  patientId:'0xabc...123', status:'Approved', date:'2026-04-17' },
  ]);

  const [logs, setLogs] = useState([
    { id:201, action:'Viewed Records',   target:'Alice Johnson Vault', date:'2026-04-12 10:00', hash:'0xaa...12b' },
    { id:202, action:'Requested Access', target:'Charlie Brown',       date:'2026-04-10 09:15', hash:'0xbb...55c' },
    { id:203, action:'Viewed Records',   target:'Diana Prince Vault',  date:'2026-04-18 14:22', hash:'0xcc...77d' },
    { id:204, action:'Requested Access', target:'Edward Norton',       date:'2026-04-28 08:05', hash:'0xdd...99e' },
  ]);

  const [searchCid, setSearchCid]       = useState('');
  const [viewerResult, setViewerResult] = useState(null);
  const [isSearching, setIsSearching]   = useState(false);

  const navItems = [
    { id:'overview',  label:'Dashboard Overview',  icon:Activity    },
    { id:'patients',  label:'Patient Roster',       icon:Users       },
    { id:'requests',  label:'Access Requests',      icon:ShieldAlert },
    { id:'viewer',    label:'Decrypted Records',    icon:FileSearch  },
    { id:'logs',      label:'Audit Logs',           icon:List        },
  ];

  const handleRequestAccess = (patient) => {
    const already = requests.find(r => r.patientId === patient.id && r.status === 'Pending');
    if (already) { alert(`A pending request already exists for ${patient.name}`); return; }
    setRequests(p => [{ id:Date.now(), patientName:patient.name, patientId:patient.id, status:'Pending', date:new Date().toISOString().split('T')[0] }, ...p]);
    setLogs(p => [{ id:Date.now(), action:'Requested Access', target:patient.name, date:new Date().toLocaleString(), hash:'0x'+Math.random().toString(16).substr(2,8) }, ...p]);
    alert(`✅ Access request sent for ${patient.name}`);
  };

  const handleSearch = () => {
    if (!searchCid) return;
    setIsSearching(true); setViewerResult(null);
    setTimeout(() => {
      setIsSearching(false);
      setViewerResult({ name:'Clinical_Report_2026.pdf', type:'PDF Document', size:'2.4 MB', hash:searchCid, patient:'Alice Johnson' });
      setLogs(p => [{ id:Date.now(), action:'Viewed Records', target:`CID: ${searchCid.substring(0,10)}…`, date:new Date().toLocaleString(), hash:'0x'+Math.random().toString(16).substr(2,8) }, ...p]);
    }, 1200);
  };

  /* ── Table helpers ── */
  const Table = ({ headers, children }) => (
    <div style={T.card}>
      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
        <thead style={T.thead}>
          <tr>{headers.map(h => <th key={h} style={{ ...T.thTd, ...T.th }}>{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );

  const Tr = ({ children }) => {
    const [hov, setHov] = useState(false);
    return (
      <tr style={{ borderBottom:'1px solid #e8f0fe', background: hov ? T.trHover : '#fff' }}
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
        {children}
      </tr>
    );
  };

  const Td = ({ children, muted, mono }) => (
    <td style={{ ...T.thTd, ...(muted ? T.tdMuted : T.td), fontFamily: mono ? 'monospace' : 'inherit', fontSize: mono ? 11 : 13 }}>
      {children}
    </td>
  );

  const PageTitle = ({ title, sub }) => (
    <div style={{ marginBottom:20 }}>
      <h2 style={{ fontSize:18, fontWeight:700, color:'#0d1b2a', margin:0 }}>{title}</h2>
      {sub && <p style={{ fontSize:12, color:'#4a6282', margin:'4px 0 0' }}>{sub}</p>}
    </div>
  );

  const renderTab = () => {
    switch (activeTab) {

      case 'overview':
        return (
          <div>
            <PageTitle title="Doctor Overview" sub="Summary of your dashboard activity" />
            <Table headers={['Metric', 'Value', 'Status']}>
              {[
                { label:'Total Patients',    value:patients.length,                                badge:'blue',   tag:'Registered'       },
                { label:'Pending Requests',  value:requests.filter(r=>r.status==='Pending').length, badge:'amber',  tag:'Awaiting Approval' },
                { label:'Approved Requests', value:requests.filter(r=>r.status==='Approved').length,badge:'green',  tag:'Access Granted'    },
                { label:'Rejected Requests', value:requests.filter(r=>r.status==='Rejected').length,badge:'red',    tag:'Access Denied'     },
                { label:'Records Viewed',    value:logs.filter(l=>l.action==='Viewed Records').length,badge:'purple',tag:'Via Smart Contract' },
                { label:'Total Audit Events',value:logs.length,                                    badge:'blue',   tag:'Blockchain Logged' },
              ].map(row => (
                <Tr key={row.label}>
                  <Td muted>{row.label}</Td>
                  <Td><strong style={{ fontSize:16 }}>{row.value}</strong></Td>
                  <Td><span style={T.badge[row.badge]}>{row.tag}</span></Td>
                </Tr>
              ))}
            </Table>

            <div style={{ marginTop:24 }}>
              <h3 style={{ fontSize:14, fontWeight:600, color:'#0d1b2a', marginBottom:12 }}>Recent Audit Activity</h3>
              <Table headers={['#','Action','Target','Date & Time','Tx Hash']}>
                {logs.slice(0,4).map((log,i) => (
                  <Tr key={log.id}>
                    <Td muted>{i+1}</Td>
                    <Td><span style={log.action.includes('Viewed') ? T.badge.green : T.badge.amber}>{log.action}</span></Td>
                    <Td muted>{log.target}</Td>
                    <Td muted>{log.date}</Td>
                    <Td mono muted>{log.hash}</Td>
                  </Tr>
                ))}
              </Table>
            </div>
          </div>
        );

      case 'patients':
        return (
          <div>
            <PageTitle title="Patient Roster" sub="All registered patients and their access status" />
            <Table headers={['#','Patient Name','Age','Condition','Last Visit','Wallet ID','Access','Action']}>
              {patients.map((p,i) => (
                <Tr key={p.id}>
                  <Td muted>{i+1}</Td>
                  <Td><strong>{p.name}</strong></Td>
                  <Td muted>{p.age}</Td>
                  <Td muted>{p.condition}</Td>
                  <Td muted>{p.lastVisit}</Td>
                  <Td mono muted>{p.id}</Td>
                  <Td>
                    <span style={p.access ? T.badge.green : T.badge.gray}>
                      {p.access ? '✓ Allowed' : '✗ Restricted'}
                    </span>
                  </Td>
                  <Td>
                    {p.access
                      ? <button style={T.btn.success} onClick={() => setActiveTab('viewer')}>View Records</button>
                      : <button style={T.btn.primary} onClick={() => handleRequestAccess(p)}>Request Access</button>
                    }
                  </Td>
                </Tr>
              ))}
            </Table>
          </div>
        );

      case 'requests':
        return (
          <div>
            <PageTitle title="Access Requests Pipeline" sub="All access requests submitted to smart contract" />
            <Table headers={['#','Patient Name','Patient Wallet ID','Date Requested','Status']}>
              {requests.map((req,i) => (
                <Tr key={req.id}>
                  <Td muted>{i+1}</Td>
                  <Td><strong>{req.patientName}</strong></Td>
                  <Td mono muted>{req.patientId}</Td>
                  <Td muted>{req.date}</Td>
                  <Td><span style={statusBadge(req.status)}>{req.status}</span></Td>
                </Tr>
              ))}
            </Table>
          </div>
        );

      case 'viewer':
        return (
          <div>
            <PageTitle title="Patient Records Viewer" sub="Query the IPFS network securely using a patient-provided CID hash" />
            <div style={{ ...T.card, padding:20, marginBottom:20, display:'flex', gap:12, alignItems:'center' }}>
              <Search style={{ width:15, height:15, color:'#4a6282', flexShrink:0 }} />
              <input type="text" placeholder="Enter IPFS CID (e.g. QmXoy...)"
                value={searchCid} onChange={e => setSearchCid(e.target.value)}
                onKeyDown={e => e.key==='Enter' && handleSearch()}
                style={{ flex:1, border:'none', outline:'none', fontSize:13, color:'#0d1b2a', background:'transparent', fontFamily:'monospace' }}
              />
              <button onClick={handleSearch} disabled={!searchCid||isSearching} style={{ ...T.btn.primary, opacity:(!searchCid||isSearching)?0.5:1 }}>
                {isSearching ? 'Decrypting…' : 'Fetch Record'}
              </button>
            </div>

            {viewerResult && (
              <div>
                <h3 style={{ fontSize:14, fontWeight:600, color:'#0d1b2a', marginBottom:12 }}>Decrypted Record Details</h3>
                <Table headers={['Field','Value']}>
                  {[
                    { field:'File Name',          value:viewerResult.name,    mono:false },
                    { field:'Associated Patient',  value:viewerResult.patient, mono:false },
                    { field:'File Type',           value:viewerResult.type,    mono:false },
                    { field:'File Size',           value:viewerResult.size,    mono:false },
                    { field:'IPFS CID',            value:viewerResult.hash,    mono:true  },
                  ].map(row => (
                    <Tr key={row.field}>
                      <Td muted>{row.field}</Td>
                      <Td mono={row.mono}>{row.value}</Td>
                    </Tr>
                  ))}
                </Table>
                <div style={{ marginTop:16 }}>
                  <button style={T.btn.success}>⬇ Download Secure File</button>
                </div>
              </div>
            )}
          </div>
        );

      case 'logs':
        return (
          <div>
            <PageTitle title="Distributed Audit Logs" sub="Tamper-proof record of all queries and access events via smart contract" />
            <Table headers={['#','Action','Target','Date & Time','Transaction Hash']}>
              {logs.map((log,i) => (
                <Tr key={log.id}>
                  <Td muted>{i+1}</Td>
                  <Td><span style={log.action.includes('Viewed') ? T.badge.green : T.badge.amber}>{log.action}</span></Td>
                  <Td muted>{log.target}</Td>
                  <Td muted>{log.date}</Td>
                  <Td mono muted>{log.hash}</Td>
                </Tr>
              ))}
            </Table>
          </div>
        );

      default: return null;
    }
  };

  const TabContent = () => renderTab();

  return (
    <DashboardLayout role="doctor" profile={profile} activeTab={activeTab} setActiveTab={setActiveTab} navigationItems={navItems}>
      <TabContent />
    </DashboardLayout>
  );
}