import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import CRMPage from './pages/CRMPage.jsx';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<CRMPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
