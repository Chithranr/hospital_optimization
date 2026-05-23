import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import EmergencyAllocation from './pages/EmergencyAllocation';
import './index.css';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-gradient-primary flex items-center justify-center z-50">
        <div className="text-center">
          <div className="w-16 h-16 rounded-lg bg-white flex items-center justify-center mx-auto mb-6 animate-bounce">
            <span className="text-3xl">🏥</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">MediSync</h1>
          <p className="text-white text-opacity-80">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
      <main className="min-h-[calc(100vh-140px)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/emergency-allocation" element={<EmergencyAllocation />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
