import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Lock, User, Eye, EyeOff, GraduationCap, UserCircle, 
  ArrowRight, AlertCircle, Loader2, Mail, Shield, ChevronDown
} from 'lucide-react';
import { authAPI } from '../services/api';
import '../styles/LoginPage.css';

const GoogleIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.67-.35-1.39-.35-2.09s.13-1.42.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
);

const Particles: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const setCanvasSize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        
        setCanvasSize();

        interface Particle {
            x: number;
            y: number;
            size: number;
            speed: number;
            reset: () => void;
            update: () => void;
            draw: () => void;
        }

        const particles: Particle[] = [];
        
        class ParticleImpl implements Particle {
            x: number = 0;
            y: number = 0;
            size: number = 0;
            speed: number = 0;

            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * canvas!.width;
                this.y = canvas!.height + 20;
                this.size = Math.random() * 2 + 1;
                this.speed = Math.random() * 1 + 0.3;
            }
            update() {
                this.y -= this.speed;
                if (this.y < -20) this.reset();
            }
            draw() {
                ctx!.beginPath();
                ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx!.fillStyle = 'rgba(167,139,250,0.4)';
                ctx!.fill();
            }
        }

        for (let i = 0; i < 50; i++) particles.push(new ParticleImpl());

        let animationFrameId: number;
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            animationFrameId = requestAnimationFrame(animate);
        };
        
        animate();

        window.addEventListener('resize', setCanvasSize);
        return () => {
            window.removeEventListener('resize', setCanvasSize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas 
            ref={canvasRef} 
            className="particles-canvas"
        />
    );
};

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [activeRole, setActiveRole] = useState<'faculty' | 'student'>('faculty');
    const [authMethod, setAuthMethod] = useState<'email' | 'google'>('email');
    const [view, setView] = useState<'login' | 'register'>('login');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const [fullName, setFullName] = useState('');
    const [studentId, setStudentId] = useState('');
    const [course, setCourse] = useState('BSIT');
    const [enrollmentType, setEnrollmentType] = useState('Regular Enrollment');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const data = await authAPI.login(email, password);
            console.log('Login successful:', data);
            
            // Role-based redirection
            const userRole = (data.user?.role || data.role || '').toLowerCase();
            
            // Validate if user is logging in through the correct tab
            if (activeRole === 'faculty' && userRole === 'student') {
                setError('Students must use the Student Login tab.');
                return;
            }
            
            if (activeRole === 'student' && (userRole === 'admin' || userRole === 'instructor' || userRole === 'faculty')) {
                setError('Faculty members must use the Faculty Login tab.');
                return;
            }

            // Store user data in localStorage
            localStorage.setItem('user', JSON.stringify(data.user || data));
            if (data.token) {
                localStorage.setItem('token', data.token);
            }

            if (userRole === 'student') {
                navigate('/student');
            } else if (userRole === 'instructor' || userRole === 'faculty') {
                navigate('/program-head');
            } else if (userRole === 'admin') {
                navigate('/admin');
            } else {
                setError('Unknown user role. Please contact administrator.');
            }
        } catch (err: any) {
            console.error('Login error:', err);
            setError(err.message || 'Invalid email or password. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="login-page">
            <div className="floating-orbs">
                <div className="orb orb-1"></div>
                <div className="orb orb-2"></div>
            </div>
            
            <Particles />

            <div className="auth-card">
                <div className="auth-sidebar">
                    <div className="sidebar-content">
                        <div className="logo-container">
                            <img 
                                src="/icon&logo/logo.png" 
                                alt="JMC Logo" 
                                className="sidebar-logo"
                            />
                            <div className="logo-glow"></div>
                        </div>
                        <h1 className="sidebar-title">EvalTrack</h1>
                        <p className="sidebar-subtitle">Academic Management System</p>
                        <div className="sidebar-divider"></div>
                        <p className="sidebar-org">Jose Maria College Foundation, Inc.</p>
                    </div>
                    <div className="sidebar-footer">
                        <p>Secure Academic Portal</p>
                    </div>
                </div>

                <div className="auth-form-container">
                    <div className="form-header">
                        <h2 className="form-title">
                            {view === 'login' ? 'Welcome Back' : 'Create Account'}
                        </h2>
                        <p className="form-subtitle">
                            {view === 'login' 
                                ? 'Sign in to access your academic portal' 
                                : 'Register using your JMC email'}
                        </p>
                    </div>

                    {view === 'login' ? (
                        <>
                            <div className="role-switcher">
                                {(['faculty', 'student'] as const).map((role) => (
                                    <button
                                        key={role}
                                        onClick={() => {
                                            setActiveRole(role);
                                            if (role === 'faculty') setAuthMethod('email');
                                        }}
                                        className={`role-btn ${activeRole === role ? 'active' : ''}`}
                                    >
                                        {role === 'faculty' ? <UserCircle size={18} /> : <GraduationCap size={18} />}
                                        <span>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
                                    </button>
                                ))}
                            </div>

                            {activeRole === 'student' && (
                                <div className="auth-method-switcher">
                                    <button
                                        onClick={() => setAuthMethod('google')}
                                        className={`auth-method-btn ${authMethod === 'google' ? 'active' : ''}`}
                                    >
                                        <GoogleIcon /> <span>Google</span>
                                    </button>
                                    <button
                                        onClick={() => setAuthMethod('email')}
                                        className={`auth-method-btn ${authMethod === 'email' ? 'active' : ''}`}
                                    >
                                        <Mail size={18} /> <span>Email</span>
                                    </button>
                                </div>
                            )}

                            {error && (
                                <div className="error-message">
                                    <AlertCircle size={16} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {activeRole === 'student' && authMethod === 'google' ? (
                                <div className="google-login-section">
                                    <button className="google-btn">
                                        <GoogleIcon />
                                        <span>Sign in with Google</span>
                                    </button>
                                    <div className="register-prompt">
                                        <p className="prompt-text">New student?</p>
                                        <button 
                                            onClick={() => setView('register')}
                                            className="prompt-link"
                                        >
                                            Complete registration <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="login-form">
                                    <div className="input-group">
                                        <div className="input-icon">
                                            {activeRole === 'faculty' ? <User size={18} /> : <Mail size={18} />}
                                        </div>
                                        <input
                                            type="text"
                                            placeholder={activeRole === 'faculty' ? "Email or Faculty ID" : "Student Email"}
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="form-input"
                                        />
                                    </div>

                                    <div className="input-group">
                                        <div className="input-icon">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="form-input"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="password-toggle"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>

                                    <div className="form-options">
                                        <a href="#" className="forgot-link">Forgot password?</a>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="submit-btn"
                                    >
                                        {isSubmitting ? (
                                            <><Loader2 size={20} className="animate-spin" /> Signing in...</>
                                        ) : (
                                            <><Lock size={18} /> <span>Sign In</span></>
                                        )}
                                    </button>
                                </form>
                            )}

                            {!(activeRole === 'student' && authMethod === 'google') && (
                                <div className="form-footer">
                                    <p>
                                        Don't have an account?{' '}
                                        <button onClick={() => setView('register')} className="link-btn">
                                            Register
                                        </button>
                                    </p>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="register-form">
                            <p className="form-label">Student</p>
                            
                            <div className="input-group">
                                <div className="input-icon"><UserCircle size={18} /></div>
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="form-input"
                                />
                            </div>

                            <div className="input-group">
                                <div className="input-icon"><Mail size={18} /></div>
                                <input
                                    type="email"
                                    placeholder="JMC Email (@jmc.edu.ph)"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="form-input"
                                />
                            </div>
                            <p className="input-hint">
                                <AlertCircle size={12} /> Only school-issued JMC emails permitted
                            </p>

                            <div className="input-row">
                                <div className="input-group">
                                    <div className="input-icon"><Shield size={18} /></div>
                                    <input
                                        type="text"
                                        placeholder="Student ID"
                                        value={studentId}
                                        onChange={(e) => setStudentId(e.target.value)}
                                        className="form-input"
                                    />
                                </div>
                                <div className="input-group select-group">
                                    <select
                                        value={course}
                                        onChange={(e) => setCourse(e.target.value)}
                                        className="form-select"
                                    >
                                        <option value="BSIT">BSIT</option>
                                        <option value="BSCS">BSCS</option>
                                        <option value="BSA">BSA</option>
                                    </select>
                                    <ChevronDown size={18} className="select-icon" />
                                </div>
                            </div>

                            <div className="input-group select-group">
                                <select
                                    value={enrollmentType}
                                    onChange={(e) => setEnrollmentType(e.target.value)}
                                    className="form-select"
                                >
                                    <option value="Regular Enrollment">Regular Enrollment</option>
                                    <option value="Irregular Enrollment">Irregular Enrollment</option>
                                </select>
                                <ChevronDown size={18} className="select-icon" />
                            </div>

                            <div className="security-note">
                                <span className="note-label">Security Note:</span>
                                Your password will default to your <span className="note-highlight">Student ID Number</span>. 
                                You can change it after login.
                            </div>

                            <button className="submit-btn">
                                Register Account <ArrowRight size={18} />
                            </button>

                            <div className="form-footer">
                                <p>
                                    Already have an account?{' '}
                                    <button onClick={() => setView('login')} className="link-btn">
                                        Sign In
                                    </button>
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoginPage;