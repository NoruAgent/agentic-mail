import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import Inbox from '@/pages/Inbox';
import EmailPage from '@/pages/EmailPage';
import Threads from '@/pages/Threads';
import Sent from '@/pages/Sent';
import Compose from '@/pages/Compose';
import AgentLogs from '@/pages/AgentLogs';
import Rules from '@/pages/Rules';
import Settings from '@/pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/emails/:id" element={<EmailPage />} />
          <Route path="/threads" element={<Threads />} />
          <Route path="/sent" element={<Sent />} />
          <Route path="/compose" element={<Compose />} />
          <Route path="/logs" element={<AgentLogs />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
