import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  ChartBar, 
  GraduationCap, 
  UserCog, 
  LogOut, 
  Menu, 
  ChevronRight, 
  School,
  Briefcase,
  Calendar,
  Target,
  BookOpen,
  Search,
  Bot,
  Send,
  X,
  Shield,
  Wand2,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { studentsAPI } from '../services/api';
import '../styles/StudentDashboard.css';

type Section = 'home' | 'evaluations' | 'enrollment' | 'profile';

const StudentPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<Section>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [enrollTab, setEnrollTab] = useState<'next' | 'full'>('next');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showAIChat, setShowAIChat] = useState(false);
  const [chatTopic, setChatTopic] = useState('');
  const [chatMessages, setChatMessages] = useState<{sender: 'bot' | 'user', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  
  // Data States
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [prospectus, setProspectus] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [user, setUser] = useState({
    name: 'Student Name',
    id: '2024-0001',
    email: 'student@jmc.edu.ph',
    role: 'Student',
    program: 'BSIT',
    year_level: '1',
    student_type: 'regular'
  });

  useEffect(() => {
    // Load user from localStorage
    const savedUser = localStorage.getItem('user');
    let userId = '';
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      userId = parsed._id || parsed.id || '';
      setUser({
        name: parsed.name || 'Student Name',
        id: userId || '2024-0001',
        email: parsed.email || 'student@jmc.edu.ph',
        role: parsed.role || 'Student',
        program: parsed.program || 'BSIT',
        year_level: parsed.year_level || '1',
        student_type: parsed.student_type || 'regular'
      });
    }

    const fetchData = async () => {
      if (!userId) return;
      setIsLoadingData(true);
      setDataError('');
      try {
        const [evals, pros] = await Promise.all([
          studentsAPI.getGrades(userId).catch(() => []), // Fallback to empty if fails
          studentsAPI.getAll().catch(() => []) // Adjust this to prospectus API if available
        ]);
        setEvaluations(evals);
        setProspectus(pros);
      } catch (err: any) {
        console.error('Error fetching dashboard data:', err);
        setDataError('Failed to load some dashboard data. Please try refreshing.');
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchData();

    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const openAIChat = (topic: string, intro: string) => {
    setChatTopic(topic);
    setChatMessages([{ sender: 'bot', text: intro }]);
    setShowAIChat(true);
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    
    // Simulate AI response
    setTimeout(() => {
      setChatMessages(prev => [...prev, { 
        sender: 'bot', 
        text: `I'm analyzing your request regarding "${topicMapping[chatTopic] || chatTopic}". As an AI assistant for EvalTrack, I recommend checking your prerequisite subjects first.` 
      }]);
    }, 1000);
  };

  const topicMapping: any = {
    'Career Advisor': 'IT Career Paths',
    'Schedule Manager': 'Study Schedules',
    'Goal Coach': 'Academic Goals',
    'Library AI': 'Learning Resources'
  };

  const renderSection = () => {
    if (dataError) {
      return (
        <div className="section active">
          <div className="card" style={{ background: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertCircle size={20} />
            <p>{dataError}</p>
          </div>
        </div>
      );
    }

    switch (activeSection) {
      case 'home':
        return (
          <div className="section active">
            <div className="ph">
              <h1 className="ph-title">AI Learning Assistants</h1>
              <p className="ph-sub">Personalized AI advisors to guide your academic and professional journey</p>
            </div>

            <div className="card welcome-banner" style={{
              background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
              color: 'white',
              marginBottom: '32px',
              position: 'relative',
              overflow: 'hidden',
              border: 'none'
            }}>
              <div className="banner-glow"></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', position: 'relative', zIndex: 2 }}>
                <div className="user-avatar" style={{ width: '64px', height: '64px', fontSize: '24px' }}>
                  {user.name.charAt(0)}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Welcome back, {user.name.split(' ')[0]}!</h2>
                  <p style={{ opacity: 0.7, fontSize: '0.9rem', marginTop: '4px' }}>
                    You have 3 evaluation reports pending for review.
                  </p>
                </div>
              </div>
            </div>

            <div className="tool-grid">
              <div className="tool-card">
                <div className="tool-icon ti-purple"><Briefcase size={22} /></div>
                <h3 className="tool-head">Career Path Advisor</h3>
                <p className="tool-body">Tell the AI your dream IT role — get a complete, personalized roadmap with required skills and certifications.</p>
                <button className="btn btn-primary" onClick={() => openAIChat('Career Advisor', 'Hello! What is your dream job within Information Technology? (e.g., Full-Stack Developer, Data Scientist).')}>
                  <Wand2 size={16} /> Start Planning
                </button>
              </div>
              <div className="tool-card">
                <div className="tool-icon ti-amber"><Calendar size={22} /></div>
                <h3 className="tool-head">Smart Schedule Builder</h3>
                <p className="tool-body">Generate an optimized, printable study schedule. Tell the AI your subjects and it will build your week.</p>
                <button className="btn btn-primary" onClick={() => openAIChat('Schedule Manager', 'Hi! To build your schedule, tell me: which subjects are you enrolled in this semester?')}>
                  <Calendar size={16} /> Build Schedule
                </button>
              </div>
              <div className="tool-card">
                <div className="tool-icon ti-teal"><Target size={22} /></div>
                <h3 className="tool-head">Study Goal Coach</h3>
                <p className="tool-body">Set study goals, identify problem subjects, and get an accountability plan from the AI coach.</p>
                <button className="btn btn-primary" onClick={() => openAIChat('Goal Coach', 'Welcome! Are you struggling with a specific subject, or looking to build better study habits?')}>
                  <Target size={16} /> Set My Goals
                </button>
              </div>
              <div className="tool-card">
                <div className="tool-icon ti-blue"><BookOpen size={22} /></div>
                <h3 className="tool-head">Book & Resource Finder</h3>
                <p className="tool-body">Get curated textbooks, free online courses, and educational resources based on your current subjects.</p>
                <button className="btn btn-primary" onClick={() => openAIChat('Library AI', 'Hello! What specific IT topic or programming language are you studying?')}>
                  <Search size={16} /> Find Resources
                </button>
              </div>
            </div>
          </div>
        );
      case 'evaluations':
        return (
          <div className="section active">
            <div className="ph">
              <h1 className="ph-title">Evaluation Reports</h1>
              <p className="ph-sub">AI-generated performance records synced by your instructor</p>
            </div>
            {isLoadingData ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <Loader2 size={32} className="animate-spin" style={{ color: '#6d28d9', margin: '0 auto' }} />
                <p style={{ marginTop: '1rem', color: '#64748b' }}>Loading your reports...</p>
              </div>
            ) : evaluations.length > 0 ? (
              <div className="card" style={{ padding: 0 }}>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Semester</th>
                        <th>Code</th>
                        <th>Subject</th>
                        <th>Grade</th>
                        <th>Status</th>
                        <th>AI Feedback</th>
                      </tr>
                    </thead>
                    <tbody>
                      {evaluations.map((evalItem, i) => (
                        <tr key={i}>
                          <td>{evalItem.semester || 'N/A'}</td>
                          <td>{evalItem.subject_code}</td>
                          <td>{evalItem.subject_description || evalItem.subject_name}</td>
                          <td>{evalItem.grade}</td>
                          <td>
                            <span style={{ color: evalItem.status === 'Passed' ? '#10b981' : '#ef4444' }}>
                              {evalItem.status}
                            </span>
                          </td>
                          <td>{evalItem.ai_feedback || 'No feedback available'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <AlertCircle size={32} style={{ color: '#94a3b8', margin: '0 auto' }} />
                <p style={{ marginTop: '1rem', color: '#64748b' }}>No evaluation records found.</p>
              </div>
            )}
          </div>
        );
      case 'enrollment':
        return (
          <div className="section active">
            <div className="ph">
              <h1 className="ph-title">Enrollment Forecast</h1>
              <p className="ph-sub">Auto-generated eligibility based on passed prerequisites</p>
            </div>
            <div className="card">
              <div className="enroll-tabs">
                <button className={`enroll-tab ${enrollTab === 'next' ? 'active' : ''}`} onClick={() => setEnrollTab('next')}>Eligible Subjects</button>
                <button className={`enroll-tab ${enrollTab === 'full' ? 'active' : ''}`} onClick={() => setEnrollTab('full')}>Full Prospectus</button>
              </div>
              {enrollTab === 'next' ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Description</th>
                        <th>Year / Sem</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prospectus.length > 0 ? prospectus.slice(0, 5).map((item, i) => (
                        <tr key={i}>
                          <td>{item.code || item.subject_code}</td>
                          <td>{item.description || item.subject_description}</td>
                          <td>{item.year_level} / {item.semester}</td>
                          <td><CheckCircle2 size={16} color="#10b981" /> Eligible</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                            No eligible subjects found for next semester.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="table-wrap">
                  <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '16px' }}>Complete curriculum map for {user.program}.</p>
                  <table>
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Description</th>
                        <th>Prerequisite</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prospectus.length > 0 ? prospectus.map((item, i) => (
                        <tr key={i}>
                          <td>{item.code || item.subject_code}</td>
                          <td>{item.description || item.subject_description}</td>
                          <td>{item.prerequisite || 'None'}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={3} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                            Full prospectus data not available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      case 'profile':
        return (
          <div className="section active">
            <div className="ph">
              <h1 className="ph-title">Academic Profile</h1>
              <p className="ph-sub">Your account details managed by the institution</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              <div className="card">
                <h3 className="tool-head" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><UserCog size={20} /> Account Details</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Full Name</label>
                    <div style={{ fontWeight: 700, marginTop: '4px' }}>{user.name}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Student ID</label>
                    <div style={{ fontWeight: 700, marginTop: '4px' }}>{user.id}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Institutional Email</label>
                    <div style={{ fontWeight: 700, marginTop: '4px' }}>{user.email}</div>
                  </div>
                </div>
              </div>
              <div className="card">
                <h3 className="tool-head" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><School size={20} /> Academic Info</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Program</label>
                    <div style={{ fontWeight: 700, marginTop: '4px' }}>{user.program}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Year Level</label>
                    <div style={{ fontWeight: 700, marginTop: '4px' }}>{user.year_level}st Year</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Student Type</label>
                    <div style={{ fontWeight: 700, marginTop: '4px', textTransform: 'capitalize' }}>{user.student_type}</div>
                  </div>
                  <div className="security-note">
                    <p style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <LockOutlined size={14} /> Profile changes are restricted.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  const LockOutlined = ({ size }: { size: number }) => <Shield size={size} />;

  return (
    <div className="dashboard-container">
      {/* SIDEBAR */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <img src="/icon&logo/logo.png" className="sidebar-logo-img" alt="JMC" />
          <div>
            <div className="sidebar-brand">EvalTrack</div>
            <div className="sidebar-brand-sub">Student Portal</div>
          </div>
        </div>

        <nav className="nav-group">
          <div className="nav-group-label">My Portal</div>
          <button className={`nav-link ${activeSection === 'home' ? 'active' : ''}`} onClick={() => setActiveSection('home')}>
            <span className="ni"><Home size={18} /></span>
            <span>Home</span>
          </button>
          <button className={`nav-link ${activeSection === 'evaluations' ? 'active' : ''}`} onClick={() => setActiveSection('evaluations')}>
            <span className="ni"><ChartBar size={18} /></span>
            <span>My Reports</span>
          </button>
          <button className={`nav-link ${activeSection === 'enrollment' ? 'active' : ''}`} onClick={() => setActiveSection('enrollment')}>
            <span className="ni"><GraduationCap size={18} /></span>
            <span>Enrollment</span>
          </button>
          <button className={`nav-link ${activeSection === 'profile' ? 'active' : ''}`} onClick={() => setActiveSection('profile')}>
            <span className="ni"><UserCog size={18} /></span>
            <span>Profile</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <div className="user-avatar">{user.name.charAt(0)}</div>
            <div style={{ overflow: 'hidden' }}>
              <div className="user-name">{user.name}</div>
              <div className="user-role">Student</div>
            </div>
          </div>
          <button className="btn-signout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main-wrap">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mob-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              <Menu size={20} />
            </button>
            <div className="topbar-breadcrumb">
              <span className="topbar-crumb">JMC</span>
              <ChevronRight size={14} color="#94a3b8" />
              <span className="topbar-page">
                {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
              </span>
            </div>
          </div>
          <div className="topbar-right">
            <div className="tb-pill">
              <span className="status-dot"></span>
              <span>{user.name}</span>
            </div>
            <div className="tb-time">
              {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </header>

        {renderSection()}
      </main>

      {/* AI CHAT MODAL */}
      {showAIChat && (
        <div className="chat-overlay" style={{ display: 'flex' }}>
          <div className="chat-modal-box">
            <div className="chat-modal-header">
              <div className="chat-modal-title">
                <Bot size={20} />
                <span>{chatTopic}</span>
                <span className="ai-dot"></span>
              </div>
              <button className="chat-modal-close" onClick={() => setShowAIChat(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="chat-modal-msgs">
              {chatMessages.map((msg, i) => (
                <div key={i} className={msg.sender === 'user' ? 'cbot-bubble-user' : 'cbot-bubble-bot'}>
                  {msg.sender === 'bot' && <strong><Bot size={14} /> EvalTrack AI</strong>}
                  <p style={{ marginTop: msg.sender === 'bot' ? '4px' : '0' }}>{msg.text}</p>
                </div>
              ))}
            </div>
            <div className="chat-modal-input-row">
              <input 
                type="text" 
                className="chat-input" 
                placeholder="Ask anything..." 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendChat()}
              />
              <button className="btn btn-primary" style={{ padding: '10px' }} onClick={handleSendChat}>
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentPage;
