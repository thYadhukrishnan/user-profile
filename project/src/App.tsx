import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Tools from './pages/Tools';
import IDPro from './pages/IDPro';
import IDProDashboard from './pages/IDProDashboard';
import NewScan from './pages/NewScan';
import IDProHistory from './pages/IDProHistory';
import BackgroundDemo from './pages/BackgroundDemo';
import RepairReplace from './pages/RepairReplace';
import StatPro from './pages/StatPro';
import About from './pages/About';
import Contact from './pages/Contact';
import AdminInsights from './pages/AdminInsights';
import AuthCallback from './pages/AuthCallback';
import Login from './pages/Login';
import Billing from './pages/Billing';
import CompanyProfile from './pages/CompanyProfile';
import UserProfile from './pages/UserProfile';

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="/idpro" element={<IDPro />} />
              <Route path="/idpro-dashboard" element={<IDProDashboard />} />
              <Route path="/idpro/new" element={<NewScan />} />
              <Route path="/idpro/history" element={<IDProHistory />} />
              <Route path="/background-demo" element={<BackgroundDemo />} />
              <Route path="/repair-replace" element={<RepairReplace />} />
              <Route path="/statpro" element={<StatPro />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/admin-insights" element={<AdminInsights />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/company-profile" element={<CompanyProfile />} />
              <Route path="/user-profile" element={<UserProfile />} />
              <Route path="/privacy" element={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="text-center"><h1 className="text-3xl font-bold text-gray-900 mb-4">Privacy Policy</h1><p className="text-gray-600">Privacy policy content coming soon.</p></div></div>} />
              <Route path="/terms" element={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="text-center"><h1 className="text-3xl font-bold text-gray-900 mb-4">Terms of Service</h1><p className="text-gray-600">Terms of service content coming soon.</p></div></div>} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </Router>
  );
}
