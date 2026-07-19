import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Stethoscope, LogOut } from 'lucide-react';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import api from './services/api';

function App() {
  const [currentAccount, setCurrentAccount] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [pendingRole, setPendingRole] = useState(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/me');
          if (res.data.user) {
             setCurrentAccount(res.data.user.publicAddress);
             setUserProfile(res.data.user);
          }
        } catch (err) {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    checkSession();
  }, []);

  const connectWallet = async (selectedRole) => {
    setPendingRole(selectedRole);
    if (!window.ethereum) {
      setCurrentAccount("0xDEMO1234567890ABCDEFALPHADEMOMODE");
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setCurrentAccount(accounts[0]);
    } catch (err) {
      console.error(err);
    }
  };

  const disconnect = () => {
    localStorage.removeItem('token');
    setCurrentAccount(null);
    setUserProfile(null);
    setPendingRole(null);
  };

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading session...</div>;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
           currentAccount && userProfile ? (
              <Navigate to={`/${userProfile.role || 'patient'}`} />
           ) : (
              <Login address={currentAccount} connectWallet={connectWallet} userProfile={userProfile} setProfile={setUserProfile} />
           )
        } />
        
        <Route path="/register" element={
          currentAccount && !userProfile ? 
          <Register address={currentAccount} setProfile={setUserProfile} role={pendingRole} /> : 
          <Navigate to="/" />
        } />

        <Route path="/patient" element={
           <PatientDashboard address={currentAccount} profile={userProfile} />
        } />
        
        <Route path="/doctor" element={
           <DoctorDashboard address={currentAccount} profile={userProfile} />
        } />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
