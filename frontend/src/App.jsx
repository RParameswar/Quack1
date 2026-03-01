import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Results from './pages/Results';
import BusinessPortal from './pages/BusinessPortal';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 relative">
        {/* Navigation Bar */}
        <nav className="bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <a href="/" className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
              CommunityBridge
            </a>
            <div className="space-x-6 flex items-center">
              <a href="/" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">Find Local Help</a>
              <a href="/business-portal" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 hover:shadow-lg transition-all">Post a Service</a>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/results" element={<Results />} />
            <Route path="/business-portal" element={<BusinessPortal />} />
          </Routes>
        </main>

      </div>
    </Router>
  );
}

export default App;
