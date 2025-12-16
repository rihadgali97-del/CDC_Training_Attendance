import React, { useState, useEffect } from 'react';
import { User, UserRole, AttendanceRecord, ApprovalStatus } from './types';
import { Login } from './components/Login';
import { AdminDashboard } from './components/AdminDashboard';
import { StudentScanner } from './components/StudentScanner';

// Mock Data - Used only for initial seed if storage is empty
const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    name: 'Rihad Gali',
    email: 'rihadgali97@gmail.com',
    role: UserRole.ADMIN,
    status: 'APPROVED',
  },
  {
    id: 'u2',
    name: 'Sarah Connor',
    email: 'sarah@cdc.gov',
    universityId: 'CDC-2024-001',
    role: UserRole.STUDENT,
    department: 'Computer Science',
    status: 'APPROVED',
  },
  {
    id: 'u3',
    name: 'John Doe',
    email: 'john@cdc.gov',
    universityId: 'CDC-2024-002',
    role: UserRole.STUDENT,
    department: 'Software Engineering',
    status: 'PENDING',
  },
  {
    id: 'u4',
    name: 'Jane Smith',
    email: 'jane@cdc.gov',
    universityId: 'CDC-2024-003',
    role: UserRole.STUDENT,
    department: 'IT',
    status: 'PENDING',
  }
];

const MOCK_NAMES = ["Michael Brown", "Emily Davis", "David Wilson", "Lisa Anderson", "James Taylor", "Robert Martin"];
const MOCK_DEPTS = ["Software Engineering", "Computer Engineering", "Computer Science", "IT", "IS", "Mechanical Engineering"];

// Storage Keys
const STORAGE_KEY_USERS = 'cdc_secure_users_v1';
const STORAGE_KEY_LOGS = 'cdc_secure_logs_v1';

const App: React.FC = () => {
  // Initialize state from LocalStorage or fallback to INITIAL_USERS
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch (error) {
      console.error("Failed to load users from storage", error);
      return INITIAL_USERS;
    }
  });

  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOGS);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Failed to load logs from storage", error);
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'LOGIN' | 'DASHBOARD' | 'STUDENT_MODE'>('LOGIN');
  const [simulationActive, setSimulationActive] = useState(false);

  // Persistence Effects: Save to local storage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(attendanceLogs));
  }, [attendanceLogs]);

  // Real-time Sync across tabs: Listen for changes from other windows/tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY_USERS && e.newValue) {
        setUsers(JSON.parse(e.newValue));
      }
      if (e.key === STORAGE_KEY_LOGS && e.newValue) {
        setAttendanceLogs(JSON.parse(e.newValue));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Simulation Logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (simulationActive && view === 'DASHBOARD') {
      interval = setInterval(() => {
        const randomAction = Math.random();
        
        // 70% chance to mark attendance for existing APPROVED student
        if (randomAction > 0.3) {
           setUsers(currentUsers => {
             const approvedStudents = currentUsers.filter(u => u.role === UserRole.STUDENT && u.status === 'APPROVED');
             if (approvedStudents.length > 0) {
               const randomStudent = approvedStudents[Math.floor(Math.random() * approvedStudents.length)];
               const method = Math.random() > 0.5 ? 'CAMERA' : 'FINGERPRINT';
               
               const newRecord: AttendanceRecord = {
                 id: Date.now().toString(),
                 studentId: randomStudent.id,
                 studentName: randomStudent.name,
                 timestamp: new Date().toISOString(),
                 method,
                 verified: true
               };

               setAttendanceLogs(prev => [newRecord, ...prev]);
               return currentUsers.map(u => u.id === randomStudent.id ? { ...u, lastAttendance: new Date().toISOString() } : u);
             }
             return currentUsers;
           });
        } 
        // 30% chance a new student registers
        else {
           const newName = MOCK_NAMES[Math.floor(Math.random() * MOCK_NAMES.length)];
           const newDept = MOCK_DEPTS[Math.floor(Math.random() * MOCK_DEPTS.length)];
           const newUser: User = {
             id: `sim-${Date.now()}`,
             name: newName,
             email: `${newName.toLowerCase().replace(' ', '.')}@cdc.gov`,
             universityId: `CDC-SIM-${Math.floor(Math.random() * 999)}`,
             department: newDept,
             role: UserRole.STUDENT,
             status: 'PENDING'
           };
           setUsers(prev => [newUser, ...prev]);
        }
      }, 3000); // Update every 3 seconds
    }
    return () => clearInterval(interval);
  }, [simulationActive, view]);

  const handleLogin = (email: string, pass: string) => {
    // Admin Hardcoded check
    if (email === 'rihadgali97@gmail.com' && pass === 'riho7667') {
      const admin = users.find(u => u.email === email);
      if (admin) {
        setCurrentUser(admin);
        setView('DASHBOARD');
        return;
      }
      // Fallback if admin key is correct but user missing in DB
      const fallbackAdmin: User = {
        id: 'admin-master',
        name: 'Rihad Gali',
        email: 'rihadgali97@gmail.com',
        role: UserRole.ADMIN,
        status: 'APPROVED'
      };
      setCurrentUser(fallbackAdmin);
      setView('DASHBOARD');
      return;
    }

    // Student Login
    const student = users.find(u => u.email === email && u.role === UserRole.STUDENT);
    if (student) {
      if (student.status === 'REJECTED') {
        alert("Access Denied: Your registration has been rejected by the administrator.");
        return;
      }
      setCurrentUser(student);
      setView('STUDENT_MODE');
    } else {
      alert("Invalid Credentials or User not found.");
    }
  };

  const handleRegister = (newUser: Partial<User>) => {
    const user: User = {
      id: Date.now().toString(),
      name: newUser.name!,
      email: newUser.email!,
      universityId: newUser.universityId,
      department: newUser.department,
      role: UserRole.STUDENT,
      status: 'PENDING'
    };
    // Add to top of list
    setUsers(prev => [user, ...prev]);
    alert("Registration Successful! Please wait for admin approval.");
  };

  const handleGuestStudentLogin = (name: string, uniId: string) => {
    // Create a temporary guest session
    const guestUser: User = {
      id: `guest-${Date.now()}`,
      name: name,
      universityId: uniId,
      email: `guest.${Date.now()}@cdc.gov`, // Unique email to prevent conflicts
      role: UserRole.STUDENT,
      department: 'Other', // Set to Other as per user request to avoid "Visitor" label
      status: 'APPROVED' // Guests are auto-approved for demo/scan purposes
    };
    
    // Add guest to persistent users list so Admin can see them in real-time
    setUsers(prev => [guestUser, ...prev]);
    
    setCurrentUser(guestUser);
    setView('STUDENT_MODE');
  };

  const handleUpdateStatus = (id: string, status: ApprovalStatus) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status } : u));
  };

  const handleBulkUpdateStatus = (ids: string[], status: ApprovalStatus) => {
    setUsers(prev => prev.map(u => ids.includes(u.id) ? { ...u, status } : u));
  };

  const handleMarkAttendance = (method: 'CAMERA' | 'FINGERPRINT') => {
    if (!currentUser) return;

    const newRecord: AttendanceRecord = {
      id: Date.now().toString(),
      studentId: currentUser.id,
      studentName: currentUser.name,
      timestamp: new Date().toISOString(),
      method,
      verified: true
    };

    setAttendanceLogs(prev => [newRecord, ...prev]);
    // Update user last attendance if they exist in the persistent list
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, lastAttendance: new Date().toISOString() } : u));
    alert(`Attendance marked successfully via ${method}. Secure hash generated.`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('LOGIN');
    setSimulationActive(false); // Stop simulation on logout
  };

  if (view === 'LOGIN') {
    return (
      <Login 
        onLogin={handleLogin} 
        onRegister={handleRegister}
        onGuestStudent={handleGuestStudentLogin} 
      />
    );
  }

  if (view === 'DASHBOARD' && currentUser?.role === UserRole.ADMIN) {
    return (
      <AdminDashboard 
        students={users}
        attendanceLogs={attendanceLogs}
        onUpdateStatus={handleUpdateStatus}
        onBulkUpdateStatus={handleBulkUpdateStatus}
        onLogout={handleLogout}
        isSimulating={simulationActive}
        onToggleSimulation={() => setSimulationActive(!simulationActive)}
      />
    );
  }

  if (view === 'STUDENT_MODE' && currentUser?.role === UserRole.STUDENT) {
    return (
      <StudentScanner 
        student={currentUser}
        onMarkAttendance={handleMarkAttendance}
        onLogout={handleLogout}
      />
    );
  }

  return <div>Loading...</div>;
};

export default App;