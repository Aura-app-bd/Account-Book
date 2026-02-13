import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './store/AppContext';
import Layout from './components/Layout';
import PublicCustomerProfile from './components/PublicCustomerProfile';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <div className="bg-gray-100 min-h-screen text-gray-900 font-sans">
            <Routes>
                {/* Public Route - Accessible without Login */}
                <Route path="/p/:shopMobile/:customerId" element={<PublicCustomerProfile />} />
                
                {/* Main App Route */}
                <Route path="/*" element={<Layout />} />
            </Routes>
        </div>
      </HashRouter>
    </AppProvider>
  );
};

export default App;