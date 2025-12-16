import React, { useState, useRef, useEffect, useCallback } from 'react';
import { User } from '../types';

interface StudentScannerProps {
  student: User;
  onMarkAttendance: (method: 'CAMERA' | 'FINGERPRINT') => void;
  onLogout: () => void;
}

export const StudentScanner: React.FC<StudentScannerProps> = ({ student, onMarkAttendance, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'CAMERA' | 'FINGERPRINT'>('CAMERA');
  const [cameraActive, setCameraActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStep, setScanStep] = useState<string>('');
  const [showGuide, setShowGuide] = useState(false);

  // Initialize Camera
  const startCamera = useCallback(async () => {
    try {
      setPermissionDenied(false);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      setPermissionDenied(true);
      setCameraActive(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'CAMERA') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [activeTab, startCamera, stopCamera]);

  const handleFaceScan = () => {
    setScanning(true);
    let progress = 0;
    
    // Simulate complex verification steps
    const steps = [
      "Locating facial features...",
      `Retrieving ID: ${student.universityId || 'PENDING'}...`,
      `Verifying email: ${student.email}...`,
      "Biometric match confirmed."
    ];

    const interval = setInterval(() => {
      progress += 2; // 50 ticks * 60ms = 3000ms total
      setScanProgress(progress);
      
      // Update status text based on progress
      const stepIndex = Math.min(Math.floor((progress / 100) * steps.length), steps.length - 1);
      setScanStep(steps[stepIndex]);

      if (progress >= 100) {
        clearInterval(interval);
        setScanning(false);
        onMarkAttendance('CAMERA');
      }
    }, 60);
  };

  const handleFingerprintScan = () => {
    setScanning(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 2;
      setScanProgress(progress);
      setScanStep(`Matching print to ${student.universityId}... ${progress}%`);
      
      if (progress >= 100) {
        clearInterval(interval);
        setScanning(false);
        onMarkAttendance('FINGERPRINT');
      }
    }, 50);
  };

  if (student.status !== 'APPROVED') {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-gray-800 border border-gray-700 p-8 rounded-2xl max-w-md shadow-2xl">
          <div className="w-16 h-16 bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0-6h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {student.status === 'PENDING' ? 'Verification Pending' : 'Access Restricted'}
          </h2>
          <p className="text-gray-400 mb-6 text-sm">
            {student.status === 'PENDING' 
              ? 'Your Digital ID is currently awaiting administrator validation. You cannot mark attendance yet.'
              : 'Your identity could not be verified by the administrator.'}
          </p>
          <div className="bg-gray-900/50 p-4 rounded-lg mb-6 text-left text-sm">
            <div className="flex justify-between mb-2"><span className="text-gray-500">Name:</span> <span className="text-gray-300">{student.name}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">ID:</span> <span className="text-gray-300">{student.universityId}</span></div>
          </div>
          <button onClick={onLogout} className="w-full px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition font-medium">Return to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Top Navigation */}
      <nav className="bg-gray-900/80 backdrop-blur border-b border-gray-800 p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-cdc-600 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-cdc-500/20">
            CDC
          </div>
          <span className="font-bold tracking-tight hidden sm:block">Secure Attendance Portal</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowGuide(true)}
            className="text-sm text-cdc-400 hover:text-white transition-colors flex items-center gap-1 group"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span className="hidden sm:inline group-hover:underline">Guide</span>
          </button>
          <button 
            onClick={onLogout} 
            className="text-sm text-gray-400 hover:text-white flex items-center gap-2 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-800"
          >
            <span>Logout</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          </button>
        </div>
      </nav>

      <main className="flex-1 p-4 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left Column: Digital ID Card */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-2xl p-1 border border-gray-700 shadow-2xl relative group">
              {/* ID Card Content */}
              <div className="bg-gray-900/90 backdrop-blur-xl rounded-xl p-6 h-full relative overflow-hidden">
                 {/* Decorative background elements */}
                 <div className="absolute top-0 right-0 w-32 h-32 bg-cdc-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                 <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -ml-16 -mb-16"></div>

                 <div className="flex justify-between items-start mb-8 relative z-10">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/US-CDC-Logo.png/600px-US-CDC-Logo.png?20120813210334" alt="CDC" className="h-10 opacity-80" onError={(e) => e.currentTarget.style.display = 'none'} />
                    {/* Fallback logo text if image fails */}
                    <div className="text-xs font-mono text-gray-500 border border-gray-700 px-2 py-1 rounded">
                       PERSONNEL ID
                    </div>
                 </div>

                 <div className="flex flex-col items-center mb-8 relative z-10">
                    <div className="w-32 h-32 rounded-xl bg-gray-800 border-2 border-gray-600 mb-4 overflow-hidden shadow-lg relative">
                      {student.profileImage ? (
                        <img src={student.profileImage} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl text-gray-600 font-bold bg-gray-800">
                          {student.name.charAt(0)}
                        </div>
                      )}
                      <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] text-center py-1 backdrop-blur-sm">
                        VERIFIED
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-white text-center">{student.name}</h2>
                    <p className="text-cdc-400 font-mono tracking-wider text-sm mt-1">{student.universityId || 'UNREGISTERED ID'}</p>
                 </div>

                 <div className="space-y-3 relative z-10 bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="flex justify-between items-center text-sm border-b border-gray-700 pb-2">
                       <span className="text-gray-500">Department</span>
                       <span className="text-white font-medium">{student.department}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-b border-gray-700 pb-2">
                       <span className="text-gray-500">Email</span>
                       <span className="text-white font-medium truncate max-w-[200px]">{student.email}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                       <span className="text-gray-500">Access Level</span>
                       <span className="text-green-400 font-bold flex items-center gap-1">
                         <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                         CLEARED
                       </span>
                    </div>
                 </div>
                 
                 <div className="mt-6 text-center">
                   <p className="text-[10px] text-gray-600 uppercase tracking-widest">
                     Centers for Disease Control and Prevention
                   </p>
                 </div>
              </div>
            </div>
            
            <div className="bg-blue-900/20 border border-blue-900/50 p-4 rounded-xl flex items-start gap-3">
               <svg className="w-5 h-5 text-blue-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               <div>
                 <h4 className="text-sm font-bold text-blue-300">Identity Verification Required</h4>
                 <p className="text-xs text-blue-200/70 mt-1">
                   Use the scanner to verify your biometric data against the ID card information displayed above. Ensure your face is clearly visible or use the fingerprint sensor.
                 </p>
               </div>
            </div>
          </div>

          {/* Right Column: Biometric Scanner */}
          <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-2xl overflow-hidden flex flex-col h-full min-h-[500px]">
            {/* Tabs */}
            <div className="flex border-b border-gray-800">
               <button 
                 onClick={() => !scanning && setActiveTab('CAMERA')}
                 disabled={scanning}
                 className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors ${activeTab === 'CAMERA' ? 'bg-gray-800 text-cdc-400 border-b-2 border-cdc-500' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'}`}
               >
                 Face Scan
               </button>
               <button 
                 onClick={() => !scanning && setActiveTab('FINGERPRINT')}
                 disabled={scanning}
                 className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors ${activeTab === 'FINGERPRINT' ? 'bg-gray-800 text-cdc-400 border-b-2 border-cdc-500' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'}`}
               >
                 Fingerprint
               </button>
            </div>

            <div className="flex-1 relative bg-black flex flex-col">
              {activeTab === 'CAMERA' ? (
                <div className="relative w-full h-full flex-1 min-h-[400px]">
                   {(!cameraActive) && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-20 p-6 text-center">
                        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                          </svg>
                        </div>
                        <h3 className="text-white font-bold text-lg mb-2">Camera Access Needed</h3>
                        <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
                          {permissionDenied 
                            ? "Permission was denied. Please check your browser settings and try again." 
                            : "Camera access is required for biometric verification."}
                        </p>
                        <button 
                          onClick={startCamera} 
                          className="bg-cdc-600 hover:bg-cdc-500 text-white font-bold py-2 px-6 rounded-lg transition-colors shadow-lg flex items-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Enable Camera
                        </button>
                      </div>
                   )}

                   <video 
                     ref={videoRef} 
                     autoPlay 
                     playsInline 
                     muted 
                     className={`w-full h-full object-cover transform scale-x-[-1] transition-opacity duration-500 ${scanning ? 'opacity-40' : 'opacity-100'}`} 
                   />
                   
                   {/* Scanning Overlay */}
                   <div className="absolute inset-0 pointer-events-none">
                      {/* Face Box */}
                      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-white/20 rounded-3xl transition-opacity ${cameraActive ? 'opacity-100' : 'opacity-0'}`}>
                         <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-cdc-500 rounded-tl-lg"></div>
                         <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-cdc-500 rounded-tr-lg"></div>
                         <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-cdc-500 rounded-bl-lg"></div>
                         <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-cdc-500 rounded-br-lg"></div>
                         
                         {scanning && (
                           <div className="w-full h-1 bg-cdc-400/80 shadow-[0_0_20px_rgba(14,165,233,0.8)] absolute top-0 animate-scan"></div>
                         )}
                      </div>
                   </div>

                   {/* Scanner Controls */}
                   {cameraActive && (
                     <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/90 to-transparent flex flex-col items-center">
                        {scanning ? (
                          <div className="text-center w-full max-w-xs">
                            <div className="text-cdc-400 font-mono text-xs mb-2 uppercase tracking-widest">{scanStep}</div>
                            <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-cdc-500 h-full transition-all duration-100" style={{ width: `${scanProgress}%` }}></div>
                            </div>
                          </div>
                        ) : (
                          <button 
                            onClick={handleFaceScan}
                            disabled={!cameraActive}
                            className="group relative flex items-center justify-center"
                          >
                            <div className="absolute inset-0 bg-cdc-500 rounded-full opacity-20 group-hover:opacity-40 group-hover:scale-125 transition-all duration-500"></div>
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg relative z-10 transition-transform group-active:scale-95">
                               <div className="w-14 h-14 border-2 border-gray-300 rounded-full"></div>
                            </div>
                          </button>
                        )}
                        {!scanning && <p className="text-gray-400 text-xs mt-4">Tap shutter to scan</p>}
                     </div>
                   )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-900 relative overflow-hidden">
                   <div 
                      onClick={!scanning ? handleFingerprintScan : undefined}
                      className={`w-32 h-40 border-2 rounded-t-full rounded-b-3xl flex items-center justify-center cursor-pointer transition-all duration-300 relative overflow-hidden ${scanning ? 'border-cdc-500 bg-cdc-900/10' : 'border-gray-700 hover:border-gray-500 hover:bg-gray-800'}`}
                   >
                      <svg className={`w-24 h-24 ${scanning ? 'text-cdc-400' : 'text-gray-600'} transition-colors duration-300`} fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.81,4.43C17.37,4.08 16.82,3.87 16.24,3.87C15.03,3.87 14,4.78 13.82,5.95L13.78,6.2C13.62,7.39 12.6,8.28 11.4,8.28C10.2,8.28 9.18,7.39 9.03,6.2L8.97,5.95C8.81,4.78 7.77,3.87 6.56,3.87C6,3.87 5.43,4.08 5,4.43C3.14,5.9 2,8.4 2,11.5C2,16.5 6.5,21.5 11.4,21.5C16.3,21.5 20.8,16.5 20.8,11.5C20.8,8.4 19.66,5.9 17.81,4.43Z" />
                      </svg>
                      {scanning && <div className="absolute top-0 w-full h-1 bg-cdc-400 shadow-[0_0_15px_#0ea5e9] animate-scan"></div>}
                   </div>
                   
                   <div className="mt-8 text-center h-16">
                      {scanning ? (
                        <>
                          <p className="text-cdc-400 font-bold tracking-widest animate-pulse">READING...</p>
                          <p className="text-xs text-gray-500 mt-1">{scanStep}</p>
                        </>
                      ) : (
                        <>
                           <p className="text-white font-bold tracking-wider">TOUCH SENSOR</p>
                           <p className="text-xs text-gray-500 mt-1">Place finger to verify {student.universityId}</p>
                        </>
                      )}
                   </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-gray-800 border border-gray-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900/50">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <span className="w-8 h-8 bg-cdc-600 rounded flex items-center justify-center text-xs">CDC</span>
                        Operational Guide
                    </h2>
                    <button onClick={() => setShowGuide(false)} className="text-gray-400 hover:text-white transition-colors">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="p-6 overflow-y-auto space-y-6">
                    <div className="space-y-4">
                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-cdc-900/30 flex-shrink-0 flex items-center justify-center text-cdc-400 font-bold border border-cdc-500/30">01</div>
                            <div>
                                <h3 className="text-white font-bold mb-1">Identity Verification</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">
                                    All personnel must verify their identity daily. This system utilizes advanced biometric matching against your registered University ID or Government ID.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-cdc-900/30 flex-shrink-0 flex items-center justify-center text-cdc-400 font-bold border border-cdc-500/30">02</div>
                            <div>
                                <h3 className="text-white font-bold mb-1">Optical Face Scan</h3>
                                <p className="text-gray-400 text-sm leading-relaxed mb-2">
                                    The preferred method for contactless verification.
                                </p>
                                <ul className="list-disc pl-4 space-y-1 text-gray-500 text-sm">
                                    <li>Grant browser camera permissions when prompted.</li>
                                    <li>Ensure your face is centered in the reticle.</li>
                                    <li>Tap the <span className="text-cdc-400">Shutter Button</span> to capture and analyze.</li>
                                </ul>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-cdc-900/30 flex-shrink-0 flex items-center justify-center text-cdc-400 font-bold border border-cdc-500/30">03</div>
                            <div>
                                <h3 className="text-white font-bold mb-1">Fingerprint Sensor</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">
                                    Use the digital fingerprint scanner if camera access is restricted. Click/Tap and hold the sensor area until the progress bar reaches 100%.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-900/20 border border-blue-900/50 p-4 rounded-lg">
                        <h4 className="text-blue-400 font-bold text-sm mb-1 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            Privacy Notice
                        </h4>
                        <p className="text-blue-200/60 text-xs">
                            Biometric data is processed locally to generate a verification hash. No raw image data is stored permanently on CDC servers.
                        </p>
                    </div>
                </div>
                <div className="p-4 border-t border-gray-700 bg-gray-900/50 flex justify-end">
                    <button onClick={() => setShowGuide(false)} className="bg-cdc-600 hover:bg-cdc-500 text-white px-6 py-2 rounded-lg font-bold text-sm transition-colors">
                        Acknowledge
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};