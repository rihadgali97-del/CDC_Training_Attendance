import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (email: string, pass: string) => void;
  onRegister: (user: Partial<User>) => void;
  onGuestStudent: (name: string, uniId: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onRegister, onGuestStudent }) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER' | 'GUEST'>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Register/Guest State
  const [fullName, setFullName] = useState('');
  const [uniId, setUniId] = useState('');
  const [dept, setDept] = useState('Software Engineering');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Guide State
  const [showGuide, setShowGuide] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      if (mode === 'LOGIN') {
        if (!email || !password) {
          setError("Credentials required.");
          setIsLoading(false);
          return;
        }
        onLogin(email, password);
      } else if (mode === 'REGISTER') {
         if (!email || !password || !fullName || !uniId) {
            setError("All fields are required.");
            setIsLoading(false);
            return;
         }
         onRegister({
            name: fullName,
            email,
            universityId: uniId,
            department: dept
         });
         setMode('LOGIN');
         setEmail('');
         setPassword('');
      } else if (mode === 'GUEST') {
        if (!fullName || !uniId) {
          setError("Name and University ID are required for guest access.");
          setIsLoading(false);
          return;
        }
        onGuestStudent(fullName, uniId);
      }
      setIsLoading(false);
    }, 800);
  };

  const getHeaderTitle = () => {
    switch (mode) {
      case 'LOGIN': return 'Training Attendance Portal';
      case 'REGISTER': return 'Student Registration';
      case 'GUEST': return 'Guest Access Portal';
      default: return 'Portal';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-cdc-900 to-black p-4">
      <div className="w-full max-w-md bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
        
        {/* Header */}
        <div className="bg-cdc-800 p-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-pattern opacity-10"></div>
          <div className="relative z-10">
            <h1 className="text-3xl font-bold text-white tracking-wider">CDC SECURE</h1>
            <p className="text-cdc-200 text-sm uppercase tracking-widest mt-1">
              {getHeaderTitle()}
            </p>
          </div>
        </div>

        {/* Tab Switcher - Only show for Login/Register */}
        {mode !== 'GUEST' && (
          <div className="flex border-b border-gray-700">
            <button 
              onClick={() => setMode('LOGIN')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${mode === 'LOGIN' ? 'text-cdc-400 bg-gray-900/50 border-b-2 border-cdc-500' : 'text-gray-400 hover:text-white'}`}
            >
              Secure Login
            </button>
            <button 
              onClick={() => setMode('REGISTER')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${mode === 'REGISTER' ? 'text-cdc-400 bg-gray-900/50 border-b-2 border-cdc-500' : 'text-gray-400 hover:text-white'}`}
            >
              New Student
            </button>
          </div>
        )}

        {/* Form */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {(mode === 'REGISTER' || mode === 'GUEST') && (
              <>
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Full Name</label>
                  <input 
                    type="text" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-cdc-500 focus:outline-none"
                    placeholder="Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">University ID</label>
                  <input 
                    type="text" 
                    value={uniId}
                    onChange={(e) => setUniId(e.target.value)}
                    className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-cdc-500 focus:outline-none"
                    placeholder="CDC-2024-XXX"
                  />
                </div>
              </>
            )}

            {mode === 'REGISTER' && (
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Department</label>
                <select 
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-cdc-500 focus:outline-none"
                >
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Computer Engineering">Computer Engineering</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="IT">Information Technology (IT)</option>
                  <option value="IS">Information Systems (IS)</option>
                  <option value="Chemical Engineering">Chemical Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}

            {(mode === 'LOGIN' || mode === 'REGISTER') && (
              <>
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Email</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-cdc-500 focus:outline-none"
                    placeholder="user@cdc.gov"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-cdc-500 focus:outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </>
            )}

            {error && (
              <div className="p-3 bg-red-900/30 border border-red-800 rounded text-red-400 text-sm text-center animate-pulse">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-cdc-600 hover:bg-cdc-500 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-cdc-500/25 transition-all mt-4"
            >
              {isLoading ? 'Processing...' : (
                mode === 'LOGIN' ? 'Secure Login' : 
                mode === 'REGISTER' ? 'Submit Application' : 'Proceed to Scanner'
              )}
            </button>
          </form>

          {mode === 'LOGIN' && (
            <div className="mt-8 pt-6 border-t border-gray-700 text-center">
              <button 
                onClick={() => {
                  setMode('GUEST');
                  setFullName('');
                  setUniId('');
                  setError('');
                }}
                className="text-cdc-400 hover:text-white text-sm font-medium transition-colors"
              >
                Access as Guest Student (Demo) &rarr;
              </button>
            </div>
          )}

          {mode === 'GUEST' && (
            <div className="mt-8 pt-6 border-t border-gray-700 text-center">
              <button 
                onClick={() => {
                  setMode('LOGIN');
                  setError('');
                }}
                className="text-gray-500 hover:text-white text-sm font-medium transition-colors"
              >
                &larr; Back to Secure Login
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-8 text-center text-gray-600 text-xs flex flex-col items-center gap-2">
        <button 
          onClick={() => setShowGuide(true)}
          className="text-cdc-500 hover:text-cdc-400 underline decoration-dotted transition-colors"
        >
          Student User Guide
        </button>
        <div>
          <p>Restricted Access System. Unauthorized access is prohibited.</p>
          <p className="mt-1">System ID: CDC-TRN-99X</p>
        </div>
      </div>

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-gray-800 border border-gray-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                <div className="p-5 border-b border-gray-700 flex justify-between items-center bg-gray-900/50">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <span className="w-6 h-6 bg-cdc-600 rounded flex items-center justify-center text-[10px]">CDC</span>
                        Access Protocols
                    </h2>
                    <button onClick={() => setShowGuide(false)} className="text-gray-400 hover:text-white transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
                    <div>
                        <h3 className="text-white font-bold text-sm mb-1">New Students</h3>
                        <p className="text-gray-400 text-xs leading-relaxed">
                            Select the "New Student" tab to register. You must provide a valid University ID. Registrations require Administrator approval before access is granted.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-sm mb-1">Returning Personnel</h3>
                        <p className="text-gray-400 text-xs leading-relaxed">
                           Use "Secure Login" with your registered email and password.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-sm mb-1">Guest Access</h3>
                        <p className="text-gray-400 text-xs leading-relaxed">
                           For demonstration or temporary visitors, use "Guest Access". This bypasses the approval queue for immediate scanner testing.
                        </p>
                    </div>
                    <div className="bg-yellow-900/20 border border-yellow-900/50 p-3 rounded">
                        <p className="text-yellow-500/80 text-[10px] uppercase font-bold tracking-wider mb-1">Security Notice</p>
                        <p className="text-yellow-200/60 text-xs">
                            All login attempts are logged. Three failed attempts will result in a temporary IP lockout.
                        </p>
                    </div>
                </div>
                <div className="p-4 border-t border-gray-700 bg-gray-900/50 flex justify-end">
                    <button onClick={() => setShowGuide(false)} className="bg-cdc-600 hover:bg-cdc-500 text-white px-4 py-2 rounded-lg font-bold text-xs transition-colors">
                        Close
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};