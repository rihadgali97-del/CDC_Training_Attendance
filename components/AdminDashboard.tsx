import React, { useState, useMemo } from 'react';
import { User, AttendanceRecord, UserRole, ApprovalStatus } from '../types';
import { generateAttendanceReport } from '../services/geminiService';

const ReportView: React.FC<{ text: string }> = ({ text }) => {
  return (
    <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap font-sans text-gray-300">
      {text}
    </div>
  );
};

interface AdminDashboardProps {
  students: User[];
  attendanceLogs: AttendanceRecord[];
  onUpdateStatus: (id: string, status: ApprovalStatus) => void;
  onBulkUpdateStatus: (ids: string[], status: ApprovalStatus) => void;
  onLogout: () => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  students, 
  attendanceLogs, 
  onUpdateStatus,
  onBulkUpdateStatus,
  onLogout,
  isSimulating,
  onToggleSimulation
}) => {
  const [activeTab, setActiveTab] = useState<'STUDENTS' | 'LOGS' | 'ANALYTICS' | 'REPORT'>('STUDENTS');
  const [reportText, setReportText] = useState<string | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  
  // Student Filter State
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());

  // Derived Data
  const studentList = useMemo(() => {
    return students.filter(s => s.role === UserRole.STUDENT && (deptFilter === 'All' || s.department === deptFilter));
  }, [students, deptFilter]);

  const departments = useMemo(() => {
     const depts = new Set(students.filter(s => s.department).map(s => s.department!));
     return ['All', ...Array.from(depts)];
  }, [students]);

  // Bulk Actions
  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedStudentIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedStudentIds(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedStudentIds.size === studentList.length) {
      setSelectedStudentIds(new Set());
    } else {
      setSelectedStudentIds(new Set(studentList.map(s => s.id)));
    }
  };

  const handleBulkApprove = () => {
    onBulkUpdateStatus(Array.from(selectedStudentIds), 'APPROVED');
    setSelectedStudentIds(new Set());
  };

  const handleBulkReject = () => {
    onBulkUpdateStatus(Array.from(selectedStudentIds), 'REJECTED');
    setSelectedStudentIds(new Set());
  };

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    setActiveTab('REPORT');
    const report = await generateAttendanceReport(students, attendanceLogs);
    setReportText(report);
    setGeneratingReport(false);
  };

  const handleRequestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Stop the tracks immediately as we just wanted to trigger the permission prompt
      stream.getTracks().forEach(track => track.stop());
      alert("System Check: Camera permission has been granted successfully.");
    } catch (err) {
      console.error(err);
      alert("System Check Failed: Camera permission was denied. Please allow camera access in your browser settings.");
    }
  };

  // Analytics Helpers
  const getDeptStats = () => {
    const counts: Record<string, number> = {};
    attendanceLogs.forEach(log => {
      const student = students.find(s => s.id === log.studentId);
      const dept = student?.department || 'Unknown';
      counts[dept] = (counts[dept] || 0) + 1;
    });
    return Object.entries(counts);
  };

  const getStatusStats = () => {
     const stats = { APPROVED: 0, PENDING: 0, REJECTED: 0 };
     students.filter(s => s.role === UserRole.STUDENT).forEach(s => {
       if (s.status === 'APPROVED') stats.APPROVED++;
       else if (s.status === 'PENDING') stats.PENDING++;
       else if (s.status === 'REJECTED') stats.REJECTED++;
     });
     return stats;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700 hidden md:flex flex-col">
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-cdc-400">CDC Admin</h2>
          <p className="text-xs text-gray-500 mt-1">Training Control Center</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('STUDENTS')}
            className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${activeTab === 'STUDENTS' ? 'bg-cdc-900/50 text-cdc-400 border border-cdc-700' : 'text-gray-400 hover:bg-gray-700'}`}
          >
            Student Management
          </button>
          <button 
            onClick={() => setActiveTab('LOGS')}
            className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${activeTab === 'LOGS' ? 'bg-cdc-900/50 text-cdc-400 border border-cdc-700' : 'text-gray-400 hover:bg-gray-700'}`}
          >
            Attendance Logs
          </button>
          <button 
            onClick={() => setActiveTab('ANALYTICS')}
            className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${activeTab === 'ANALYTICS' ? 'bg-cdc-900/50 text-cdc-400 border border-cdc-700' : 'text-gray-400 hover:bg-gray-700'}`}
          >
            Graphical Analytics
          </button>
          <button 
            onClick={handleGenerateReport}
            className={`w-full text-left px-4 py-3 rounded-lg transition-colors group ${activeTab === 'REPORT' ? 'bg-purple-900/30 text-purple-400 border border-purple-700' : 'text-gray-400 hover:bg-gray-700'}`}
          >
            <span className="flex items-center gap-2">
               AI Analysis
               {generatingReport && <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></span>}
            </span>
          </button>
        </nav>
        <div className="p-4 border-t border-gray-700 space-y-2">
          <button 
             onClick={handleRequestCameraPermission} 
             className="w-full text-left px-4 py-2 text-sm text-cdc-400 hover:text-white transition-colors flex items-center gap-2 group"
           >
             <svg className="w-4 h-4 text-cdc-500 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
             </svg>
             Enable Camera Access
           </button>
          <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:text-red-300 flex items-center gap-2 group">
             <svg className="w-4 h-4 text-red-500 group-hover:text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
             </svg>
            Secure Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex justify-between items-center w-full md:w-auto">
                <h1 className="text-xl font-bold md:hidden">CDC Admin</h1>
                {/* Mobile Logout/Cam Buttons */}
                <div className="flex items-center gap-3 md:hidden">
                    <button 
                      onClick={handleRequestCameraPermission} 
                      className="p-2 text-cdc-400 bg-gray-800 rounded-lg hover:bg-gray-700 hover:text-white"
                      title="Enable Camera Access"
                    >
                       <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                       </svg>
                    </button>
                    <button onClick={onLogout} className="text-sm text-red-400 font-medium">Logout</button>
                </div>
            </div>

            {/* Simulation Toggle - Visible on Desktop/Mobile */}
            <div className="flex items-center gap-3 bg-gray-800 p-2 rounded-lg border border-gray-700 w-full md:w-auto justify-between md:justify-start">
               <div className="flex items-center gap-2">
                 <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status:</span>
                 {isSimulating ? (
                   <span className="flex items-center gap-2 text-green-400 text-xs font-bold animate-pulse">
                     <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                     LIVE FEED
                   </span>
                 ) : (
                   <span className="text-gray-500 text-xs font-bold">PAUSED</span>
                 )}
               </div>
               <button 
                 onClick={onToggleSimulation}
                 className={`px-4 py-1.5 rounded text-xs font-bold transition-colors ${
                   isSimulating 
                     ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50 border border-red-800' 
                     : 'bg-cdc-600 text-white hover:bg-cdc-500'
                 }`}
               >
                 {isSimulating ? 'Stop Simulation' : 'Start Simulation'}
               </button>
            </div>
        </header>

        {activeTab === 'STUDENTS' && (
          <div>
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
               <div>
                  <h2 className="text-2xl font-bold text-white">Student Directory</h2>
                  <p className="text-sm text-gray-400">Manage access and approvals</p>
               </div>
               
               <div className="flex items-center gap-3">
                  <select 
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-cdc-500"
                  >
                    {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                  </select>
               </div>
             </div>

             {/* Bulk Actions Bar */}
             {selectedStudentIds.size > 0 && (
               <div className="bg-cdc-900/30 border border-cdc-700 p-3 rounded-lg mb-4 flex items-center justify-between animate-pulse">
                 <span className="text-sm text-cdc-200 font-bold ml-2">{selectedStudentIds.size} Students Selected</span>
                 <div className="flex gap-2">
                   <button onClick={handleBulkApprove} className="px-4 py-1 bg-green-600 hover:bg-green-500 text-white text-xs font-bold rounded shadow-lg">Approve Selected</button>
                   <button onClick={handleBulkReject} className="px-4 py-1 bg-red-900/50 border border-red-700 hover:bg-red-800 text-red-300 text-xs font-bold rounded">Reject Selected</button>
                 </div>
               </div>
             )}

             <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden shadow-xl">
                <table className="w-full text-left">
                  <thead className="bg-gray-900/80 text-gray-400 text-xs uppercase">
                    <tr>
                      <th className="p-4 w-10">
                        <input 
                          type="checkbox" 
                          checked={studentList.length > 0 && selectedStudentIds.size === studentList.length}
                          onChange={toggleSelectAll}
                          className="rounded border-gray-600 bg-gray-700 text-cdc-500 focus:ring-offset-gray-900"
                        />
                      </th>
                      <th className="p-4">Student Identity</th>
                      <th className="p-4">Department</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {studentList.map(student => (
                      <tr key={student.id} className={`hover:bg-gray-700/30 transition ${selectedStudentIds.has(student.id) ? 'bg-cdc-900/10' : ''}`}>
                        <td className="p-4">
                           <input 
                            type="checkbox" 
                            checked={selectedStudentIds.has(student.id)}
                            onChange={() => toggleSelection(student.id)}
                            className="rounded border-gray-600 bg-gray-700 text-cdc-500 focus:ring-offset-gray-900"
                          />
                        </td>
                        <td className="p-4">
                           <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-gray-300 overflow-hidden">
                                {student.profileImage ? <img src={student.profileImage} alt="avatar" className="w-full h-full object-cover" /> : student.name.charAt(0)}
                             </div>
                             <div>
                               <div className="font-bold text-white">{student.name}</div>
                               <div className="text-xs text-gray-500">{student.universityId || 'No ID'}</div>
                             </div>
                           </div>
                        </td>
                        <td className="p-4">
                          <span className="text-xs font-medium text-gray-300 px-2 py-1 bg-gray-700 rounded-full">
                            {student.department || 'General'}
                          </span>
                        </td>
                        <td className="p-4">
                           <span className={`text-xs font-bold px-2 py-1 rounded border ${
                             student.status === 'APPROVED' ? 'bg-green-900/20 text-green-400 border-green-900' :
                             student.status === 'REJECTED' ? 'bg-red-900/20 text-red-400 border-red-900' :
                             'bg-yellow-900/20 text-yellow-400 border-yellow-900'
                           }`}>
                             {student.status}
                           </span>
                        </td>
                        <td className="p-4 text-right">
                          {student.status === 'PENDING' && (
                            <div className="flex justify-end gap-2">
                              <button onClick={() => onUpdateStatus(student.id, 'APPROVED')} className="text-green-400 hover:text-green-300 text-xs font-bold uppercase">Approve</button>
                              <button onClick={() => onUpdateStatus(student.id, 'REJECTED')} className="text-red-400 hover:text-red-300 text-xs font-bold uppercase">Reject</button>
                            </div>
                          )}
                           {student.status === 'APPROVED' && (
                             <button onClick={() => onUpdateStatus(student.id, 'REJECTED')} className="text-red-400 hover:text-red-300 text-xs font-bold uppercase">Revoke</button>
                           )}
                           {student.status === 'REJECTED' && (
                             <button onClick={() => onUpdateStatus(student.id, 'APPROVED')} className="text-gray-500 hover:text-white text-xs font-bold uppercase">Re-Approve</button>
                           )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {studentList.length === 0 && <div className="p-8 text-center text-gray-500">No students found for this filter.</div>}
             </div>
          </div>
        )}

        {activeTab === 'LOGS' && (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-white border-b border-gray-700 pb-4 flex justify-between items-center">
              <span>Attendance Records</span>
              {isSimulating && <span className="text-xs font-mono text-green-400 animate-pulse">● LIVE UPDATES</span>}
            </h2>
            <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-900/50 text-gray-400 text-xs uppercase">
                  <tr>
                    <th className="p-4 font-medium tracking-wider">Date</th>
                    <th className="p-4 font-medium tracking-wider">Time</th>
                    <th className="p-4 font-medium tracking-wider">Student</th>
                    <th className="p-4 font-medium tracking-wider">Method</th>
                    <th className="p-4 font-medium tracking-wider">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {attendanceLogs.map((log) => {
                    const date = new Date(log.timestamp);
                    return (
                      <tr key={log.id} className="hover:bg-gray-700/30 transition animate-scan-in">
                        <td className="p-4 text-sm text-gray-300 font-mono">
                          {date.toLocaleDateString()}
                        </td>
                        <td className="p-4 text-sm text-gray-300 font-mono">
                          {date.toLocaleTimeString()}
                        </td>
                        <td className="p-4 font-medium text-white">
                          {log.studentName}
                        </td>
                        <td className="p-4">
                          <span className={`text-xs px-2 py-1 rounded border ${log.method === 'CAMERA' ? 'border-blue-800 bg-blue-900/20 text-blue-400' : 'border-purple-800 bg-purple-900/20 text-purple-400'}`}>
                            {log.method}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-green-400 text-sm flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            Verified
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {attendanceLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-500">No records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'ANALYTICS' && (
           <div>
             <h2 className="text-2xl font-bold mb-6 text-white border-b border-gray-700 pb-4">Graphical Analytics</h2>
             
             <div className="grid md:grid-cols-2 gap-6">
                {/* Department Distribution */}
                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                  <h3 className="text-lg font-bold text-cdc-400 mb-4">Attendance by Department</h3>
                  <div className="space-y-3">
                    {getDeptStats().map(([dept, count]) => (
                      <div key={dept}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{dept}</span>
                          <span className="text-gray-400">{count} visits</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2.5">
                          <div className="bg-cdc-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${(count / Math.max(...getDeptStats().map(([,c]) => c), 1)) * 100}%` }}></div>
                        </div>
                      </div>
                    ))}
                    {getDeptStats().length === 0 && <p className="text-gray-500 text-sm">No data yet.</p>}
                  </div>
                </div>

                {/* Status Distribution */}
                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                   <h3 className="text-lg font-bold text-cdc-400 mb-4">Student Status Overview</h3>
                   <div className="flex items-center justify-center gap-8">
                      {/* Simple CSS Donut Chart */}
                      <div className="relative w-32 h-32 rounded-full border-8 border-gray-700 flex items-center justify-center transition-all">
                         <div className="text-center">
                            <div className="text-2xl font-bold text-white">{students.filter(s=>s.role===UserRole.STUDENT).length}</div>
                            <div className="text-xs text-gray-500">Total</div>
                         </div>
                      </div>
                      <div className="space-y-2 text-sm">
                         <div className="flex items-center gap-2">
                           <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                           <span>Approved: {getStatusStats().APPROVED}</span>
                         </div>
                         <div className="flex items-center gap-2">
                           <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                           <span>Pending: {getStatusStats().PENDING}</span>
                         </div>
                         <div className="flex items-center gap-2">
                           <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                           <span>Rejected: {getStatusStats().REJECTED}</span>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
           </div>
        )}

        {activeTab === 'REPORT' && (
          <div className="h-full flex flex-col">
             <h2 className="text-2xl font-bold mb-6 text-white border-b border-gray-700 pb-4 flex items-center gap-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Gemini AI Analysis</span>
             </h2>
             
             {generatingReport ? (
               <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                  <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="animate-pulse">Analyzing encryption patterns...</p>
                  <p className="text-xs text-gray-600 mt-2">Connecting to Gemini Neural Network</p>
               </div>
             ) : (
               <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 shadow-2xl overflow-y-auto">
                 {reportText ? (
                   <ReportView text={reportText} />
                 ) : (
                   <p className="text-gray-500">Report generation failed or empty.</p>
                 )}
               </div>
             )}
          </div>
        )}
      </main>
    </div>
  );
};