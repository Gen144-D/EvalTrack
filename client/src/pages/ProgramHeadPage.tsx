import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ClipboardCheck, 
  BarChart3, 
  UserPlus, 
  Users, 
  Bot, 
  MessageSquare, 
  LogOut, 
  ChevronRight, 
  School, 
  Calendar, 
  Search, 
  RefreshCw, 
  Wand2, 
  CheckCircle2, 
  Lightbulb, 
  User, 
  Trophy, 
  Menu, 
  BookOpen,
  ChevronDown
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { studentsAPI, usersAPI, programsAPI, coursesAPI } from '../services/api';

// --- Types --- 
type Section = 'dashboard' | 'evaluate' | 'reports' | 'enrollment' | 'monitoring' | 'exams' | 'messages' | 'subjects'; 

interface ToolCardProps { 
  icon: LucideIcon; 
  iconBg: string; 
  title: string; 
  description: string; 
  buttonText: string; 
  onClick: () => void; 
} 

// --- Particles Component --- 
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

        const particles: any[] = []; 
        class Particle { 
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
                ctx!.fillStyle = 'rgba(124, 58, 237, 0.1)'; 
                ctx!.fill(); 
            } 
        } 

        for (let i = 0; i < 40; i++) particles.push(new Particle()); 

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
            style={{ 
                position: 'fixed', 
                top: 0, 
                left: 0, 
                width: '100%', 
                height: '100%', 
                zIndex: 0, 
                pointerEvents: 'none' 
            }} 
        /> 
    ); 
}; 

// --- ToolCard Component --- 
const ToolCard: React.FC<ToolCardProps> = ({ icon: Icon, iconBg, title, description, buttonText, onClick }) => ( 
  <div className="tool-card"> 
    <div className="tool-icon" style={{ background: iconBg }}> 
      <Icon size={24} /> 
    </div> 
    <div className="tool-head">{title}</div> 
    <div className="tool-body">{description}</div> 
    <button className="btn btn-primary" onClick={onClick}> 
      <Icon size={16} /> {buttonText} 
    </button> 
  </div> 
); 

// --- ProgramHeadPage Component --- 
const ProgramHeadPage: React.FC = () => { 
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [activeSection, setActiveSection] = useState<Section>('dashboard'); 
    const [isSidebarOpen, setIsSidebarOpen] = useState(false); 
    const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString()); 

    // Evaluate Section States
    const [searchQuery, setSearchQuery] = useState('');
    const [foundStudent, setFoundStudent] = useState<any>(null);
    const [isSearching, setIsSearching] = useState(false);

    // Backend Data States
    const [students, setStudents] = useState<any[]>([]);
    const [programs, setPrograms] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Filter States for Monitoring
    const [filters, setFilters] = useState({
        program: '',
        yearLevel: '',
        academicYear: '',
        enrollmentStatus: '',
        search: ''
    });

    // AI Evaluation States
    const [selectedTerm, setSelectedTerm] = useState('1st Year - 1st Semester');
    const [studentGrades, setStudentGrades] = useState<{[key: string]: number | ''}>({});
    const [evaluationReport, setEvaluationReport] = useState<any>(null);
    const [showEvaluation, setShowEvaluation] = useState(false);
    const [isEvaluating, setIsEvaluating] = useState(false);

    // Subject Management States
    const [courses, setCourses] = useState<any[]>([]);
    const [showSubjectModal, setShowSubjectModal] = useState(false);
    const [editingSubject, setEditingSubject] = useState<any>(null);
    const [subjectForm, setSubjectForm] = useState({
        code: '',
        title: '',
        units: 3.0,
        course_type: 'IT',
        prerequisites: '',
        description: ''
    });

    // BSIT Curriculum Data
    const curriculumData: {[key: string]: any[]} = {
        '1st Year - 1st Semester': [
            { code: 'GE 10', title: 'Environmental Science', units: 3.0, prerequisite: '-' },
            { code: 'GE 11', title: 'The Entrepreneurial Mind', units: 3.0, prerequisite: '-' },
            { code: 'GE 4', title: 'Readings in the Philippine History', units: 3.0, prerequisite: '-' },
            { code: 'GE 5', title: 'The Contemporary World', units: 3.0, prerequisite: '-' },
            { code: 'GE 9', title: 'Life and Works of Rizal', units: 3.0, prerequisite: '-' },
            { code: 'IT 101', title: 'Introduction to Computing', units: 3.0, prerequisite: '-' },
            { code: 'IT 102', title: 'Computer Programming 1', units: 3.0, prerequisite: '-' },
            { code: 'NSTP 1', title: 'National Service Training Program I', units: 3.0, prerequisite: '-' },
            { code: 'PE 1', title: 'Physical Education 1', units: 2.0, prerequisite: '-' },
            { code: 'SF 1', title: 'Student Formation 1', units: 1.0, prerequisite: '-' }
        ],
        '1st Year - 2nd Semester': [
            { code: 'GE 1', title: 'Understanding the Self', units: 3.0, prerequisite: '-' },
            { code: 'GE 2', title: 'Mathematics in the Modern World', units: 3.0, prerequisite: '-' },
            { code: 'GE 3', title: 'Purposive Communication', units: 3.0, prerequisite: '-' },
            { code: 'IT 103', title: 'Computer Programming 2', units: 3.0, prerequisite: 'IT 102' },
            { code: 'IT 104', title: 'Introduction to Human Computer Interaction', units: 3.0, prerequisite: 'IT 101' },
            { code: 'IT 105', title: 'Discrete Mathematics 1', units: 3.0, prerequisite: 'IT 102' },
            { code: 'NSTP 2', title: 'National Service Training Program II', units: 3.0, prerequisite: 'NSTP 1' },
            { code: 'PE 2', title: 'Physical Education 2', units: 2.0, prerequisite: 'PE 1' },
            { code: 'SF 2', title: 'Student Formation 2', units: 1.0, prerequisite: 'SF 1' }
        ],
        '2nd Year - 1st Semester': [
            { code: 'GE 6', title: 'Art Appreciation', units: 3.0, prerequisite: '-' },
            { code: 'GE 7', title: 'Science, Technology and Society', units: 3.0, prerequisite: '-' },
            { code: 'GE 8', title: 'Ethics', units: 3.0, prerequisite: '-' },
            { code: 'IT 201', title: 'Data Structures and Algorithms', units: 3.0, prerequisite: 'IT 103' },
            { code: 'IT 202', title: 'Networking 1', units: 3.0, prerequisite: 'IT 101' },
            { code: 'IT ELEC 1', title: 'Object-Oriented Programming', units: 3.0, prerequisite: 'IT 103' },
            { code: 'IT ELEC 2', title: 'Platform Technologies', units: 3.0, prerequisite: 'IT 101' },
            { code: 'PE 3', title: 'Physical Education 3', units: 2.0, prerequisite: 'PE 2' },
            { code: 'SF 3', title: 'Student Formation 3', units: 1.0, prerequisite: 'SF 1' }
        ],
        '2nd Year - 2nd Semester': [
            { code: 'IT 203', title: 'Information Management', units: 3.0, prerequisite: '-' },
            { code: 'IT 204', title: 'Quantitative Methods', units: 3.0, prerequisite: '-' },
            { code: 'IT 205', title: 'Integrative Programming & Technologies', units: 3.0, prerequisite: '-' },
            { code: 'IT 206', title: 'Networking 2', units: 3.0, prerequisite: 'IT 103' },
            { code: 'IT 207', title: 'Multimedia', units: 3.0, prerequisite: 'IT 101' },
            { code: 'IT ELEC 3', title: 'Web Systems and Technologies 1', units: 3.0, prerequisite: 'IT 103' },
            { code: 'PE 4', title: 'Physical Education 4', units: 3.0, prerequisite: 'IT 101' },
            { code: 'SF 4', title: 'Student Formation 4', units: 1.0, prerequisite: '-' }
        ],
        '3rd Year - 1st Semester': [
            { code: 'GE 12', title: 'Reading Visual Art', units: 3.0, prerequisite: '-' },
            { code: 'IT 301', title: 'Advanced Database Systems', units: 3.0, prerequisite: 'IT 203' },
            { code: 'IT 302', title: 'System Integration and Architecture', units: 3.0, prerequisite: 'IT 203' },
            { code: 'IT 303', title: 'Event-Driven Programming', units: 3.0, prerequisite: 'IT 203' },
            { code: 'IT 304', title: 'Information Assurance and Security 1', units: 3.0, prerequisite: 'IT 205' },
            { code: 'IT 305', title: 'Mobile Application Development', units: 3.0, prerequisite: 'IT 206' },
            { code: 'IT 306', title: 'Game Development', units: 3.0, prerequisite: 'IT 205' },
            { code: 'IT 307', title: 'Web Systems and Technologies 2', units: 3.0, prerequisite: '-' },
            { code: 'SF 5', title: 'Student Formation 5', units: 1.0, prerequisite: 'SF 1' }
        ],
        '3rd Year - 2nd Semester': [
            { code: 'IT 308', title: 'Information Assurance and Security 2', units: 3.0, prerequisite: 'IT 304' },
            { code: 'IT 309', title: 'Application Development & Emerging Tech', units: 3.0, prerequisite: 'IT 303' },
            { code: 'IT 310', title: 'Data Science and Analytics', units: 3.0, prerequisite: 'IT 301' },
            { code: 'IT 311', title: 'Technopreneurship', units: 3.0, prerequisite: '-' },
            { code: 'IT 312', title: 'Embedded Systems', units: 3.0, prerequisite: 'IT 303' },
            { code: 'IT ELEC 4', title: 'System Integration and Architecture 2', units: 3.0, prerequisite: 'IT 302' },
            { code: 'SF 6', title: 'Student Formation 6', units: 1.0, prerequisite: 'SF 1' }
        ],
        'Summer Term': [
            { code: 'CAP 101', title: 'Capstone Project and Research 1', units: 3.0, prerequisite: 'Third Year Standing' },
            { code: 'SP 101', title: 'Social and Professional Issues', units: 3.0, prerequisite: 'Third Year Standing' }
        ]
    };

    // Load data on mount
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [studentsData, programsData, usersData, coursesData] = await Promise.all([
                studentsAPI.getAll(),
                programsAPI.getAll(),
                usersAPI.getAll(),
                coursesAPI.getAll()
            ]);
            setStudents(studentsData);
            setPrograms(programsData);
            setUsers(usersData);
            setCourses(coursesData);
        } catch (err: any) {
            setError(err.message || 'Failed to load data');
            console.error('Error loading data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        const timer = setInterval(() => { 
            setCurrentTime(new Date().toLocaleTimeString()); 
        }, 1000); 
        return () => clearInterval(timer); 
    }, []); 

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
    };

    const handleSearchStudent = async () => {
        if (!searchQuery) return;
        setIsSearching(true);
        setFoundStudent(null);
        
        try {
            const searchLower = searchQuery.toLowerCase().trim();
            let matchedStudent = null;
            let matchedUser = null;
            
            // First, try to find by user name or email in the loaded users
            matchedUser = users.find((u: any) => 
                u.name?.toLowerCase().includes(searchLower) ||
                u.email?.toLowerCase().includes(searchLower)
            );
            
            if (matchedUser) {
                // Find the student record for this user
                matchedStudent = students.find((s: any) => s.user_id === matchedUser._id);
            }
            
            // If no match by user, try searching by student ID
            if (!matchedStudent) {
                matchedStudent = students.find((s: any) => 
                    s._id.toLowerCase().includes(searchLower)
                );
                
                if (matchedStudent) {
                    matchedUser = users.find((u: any) => u._id === matchedStudent.user_id);
                }
            }
            
            // If still no match, try the search API
            if (!matchedStudent && searchLower.length >= 2) {
                try {
                    const searchResults = await studentsAPI.search(searchQuery);
                    if (searchResults && searchResults.length > 0) {
                        matchedStudent = searchResults[0];
                        matchedUser = users.find((u: any) => u._id === matchedStudent.user_id);
                        
                        // If user not in local state, create a temporary user object from populated data
                        if (!matchedUser && matchedStudent.user_id) {
                            matchedUser = {
                                _id: matchedStudent.user_id._id || matchedStudent.user_id,
                                name: matchedStudent.user_id.name || 'Unknown',
                                email: matchedStudent.user_id.email || ''
                            };
                        }
                    }
                } catch (apiErr) {
                    // Student not found via API
                    console.log('Student not found via API search');
                }
            }
            
            if (matchedStudent && matchedUser) {
                const program = programs.find((p: any) => p.code === matchedStudent.program_code);
                setFoundStudent({
                    ...matchedStudent,
                    name: matchedUser.name || 'Unknown',
                    email: matchedUser.email || '',
                    program: program?.name || matchedStudent.program_code,
                    program_code: matchedStudent.program_code,
                    year_level: matchedStudent.year_level,
                    student_type: matchedStudent.student_type,
                    enrollment_status: matchedStudent.enrollment_status,
                    gpa: matchedStudent.gpa
                });
                // Reset evaluation states when new student is found
                setStudentGrades({});
                setEvaluationReport(null);
                setShowEvaluation(false);
            } else {
                setFoundStudent(null);
                alert('Student not found. Please check the ID, name, or email and try again.');
            }
        } catch (err) {
            console.error('Search error:', err);
            setFoundStudent(null);
            alert('Error searching for student. Please try again.');
        } finally {
            setIsSearching(false);
        }
    };

    // AI Evaluation Functions
    const handleGradeChange = (subjectCode: string, grade: string) => {
        const numGrade = grade === '' ? '' : parseFloat(grade);
        setStudentGrades(prev => ({
            ...prev,
            [subjectCode]: numGrade
        }));
    };

    const getGradeStatus = (grade: number | ''): 'PASSED' | 'FAILED' | 'NOT_TAKEN' => {
        if (grade === '') return 'NOT_TAKEN';
        // JMC uses 1-100 grading system: 75 and above is PASSED
        if (grade >= 75 && grade <= 100) return 'PASSED';
        return 'FAILED';
    };

    const getNextTerm = (currentTerm: string): string => {
        const termOrder = [
            '1st Year - 1st Semester',
            '1st Year - 2nd Semester',
            '2nd Year - 1st Semester',
            '2nd Year - 2nd Semester',
            '3rd Year - 1st Semester',
            '3rd Year - 2nd Semester',
            'Summer Term'
        ];
        const currentIndex = termOrder.indexOf(currentTerm);
        return currentIndex >= 0 && currentIndex < termOrder.length - 1 
            ? termOrder[currentIndex + 1] 
            : '';
    };

    const evaluateStudent = () => {
        setIsEvaluating(true);
        
        const currentSubjects = curriculumData[selectedTerm] || [];
        const evaluatedSubjects = currentSubjects.map(subject => {
            const grade = studentGrades[subject.code] || '';
            const status = getGradeStatus(grade as number | '');
            return {
                ...subject,
                grade,
                status
            };
        });

        const passedSubjects = evaluatedSubjects.filter(s => s.status === 'PASSED');
        const failedSubjects = evaluatedSubjects.filter(s => s.status === 'FAILED');
        const notTakenSubjects = evaluatedSubjects.filter(s => s.status === 'NOT_TAKEN');

        const totalUnitsEnrolled = currentSubjects.reduce((sum, s) => sum + s.units, 0);
        const totalUnitsPassed = passedSubjects.reduce((sum, s) => sum + s.units, 0);
        const totalUnitsFailed = failedSubjects.reduce((sum, s) => sum + s.units, 0);

        // Calculate GPA for 1-100 grading system
        // JMC GPA Formula: (Total Grade Points / Total Units) then convert to 1.0-5.0 scale
        // 100 = 1.0, 75 = 3.0, below 75 = 5.0 (failed)
        const gradedSubjects = evaluatedSubjects.filter(s => s.grade !== '');
        const totalGradePoints = gradedSubjects.reduce((sum, s) => sum + (s.grade as number) * s.units, 0);
        const totalGradedUnits = gradedSubjects.reduce((sum, s) => sum + s.units, 0);
        const averageGrade = totalGradedUnits > 0 ? (totalGradePoints / totalGradedUnits) : 0;
        // Convert 1-100 average to 1.0-5.0 GPA scale
        // Formula: GPA = 5.0 - ((average - 50) / 50) * 4.0, clamped between 1.0 and 5.0
        let gpaValue = 5.0 - ((averageGrade - 50) / 50) * 4.0;
        gpaValue = Math.max(1.0, Math.min(5.0, gpaValue));
        const gpa = gpaValue.toFixed(2);

        // Determine academic standing
        let academicStanding = 'Regular';
        if (failedSubjects.length > 0) {
            academicStanding = 'Irregular';
            // Check if any major IT subjects failed
            const majorFailed = failedSubjects.filter(s => s.code.startsWith('IT ') && !s.code.includes('ELEC'));
            if (majorFailed.length > 0) {
                academicStanding = 'Probationary';
            }
        }

        // Generate next semester recommendations
        const nextTerm = getNextTerm(selectedTerm);
        let nextSemesterSubjects: any[] = [];
        
        if (nextTerm && curriculumData[nextTerm]) {
            nextSemesterSubjects = curriculumData[nextTerm].map(subject => {
                const prerequisite = subject.prerequisite;
                let status: 'REGULAR' | 'RETAKE' | 'BLOCKED' = 'REGULAR';
                let reason = '';

                if (prerequisite && prerequisite !== '-') {
                    const prereqSubject = evaluatedSubjects.find(s => s.code === prerequisite);
                    if (prereqSubject) {
                        if (prereqSubject.status === 'FAILED') {
                            status = 'BLOCKED';
                            reason = `Prerequisite ${prerequisite} failed`;
                        }
                    }
                }

                // Check if this subject was failed in current term (for retake)
                const currentSubject = evaluatedSubjects.find(s => s.code === subject.code);
                if (currentSubject && currentSubject.status === 'FAILED') {
                    status = 'RETAKE';
                    reason = 'Failed in current term';
                }

                return {
                    ...subject,
                    status,
                    reason
                };
            });
        }

        // Generate enrollment advice
        let enrollmentAdvice = '';
        if (failedSubjects.length === 0) {
            enrollmentAdvice = 'Student is eligible for regular load next semester. All prerequisites met.';
        } else if (failedSubjects.length <= 2) {
            enrollmentAdvice = `Student has ${failedSubjects.length} failed subject(s). Recommend retaking failed subjects while proceeding with regular load.`;
        } else {
            enrollmentAdvice = `Student has ${failedSubjects.length} failed subjects. Recommend reducing load to focus on retakes and avoid academic probation.`;
        }

        setEvaluationReport({
            studentInfo: {
                name: foundStudent?.name || 'Unknown',
                id: foundStudent?._id || '',
                program: foundStudent?.program || 'BSIT',
                yearLevel: selectedTerm.split(' - ')[0],
                semester: selectedTerm.split(' - ')[1]
            },
            subjects: evaluatedSubjects,
            summary: {
                totalUnitsEnrolled,
                totalUnitsPassed,
                totalUnitsFailed,
                gpa,
                academicStanding,
                passedCount: passedSubjects.length,
                failedCount: failedSubjects.length,
                notTakenCount: notTakenSubjects.length
            },
            failedSubjects: failedSubjects.map(s => ({ code: s.code, title: s.title, grade: s.grade })),
            nextSemester: {
                term: nextTerm,
                subjects: nextSemesterSubjects
            },
            enrollmentAdvice
        });

        setShowEvaluation(true);
        setIsEvaluating(false);
    };

    const saveGrades = async () => {
        if (!foundStudent) return;
        
        try {
            const gradesToSave = Object.entries(studentGrades)
                .filter(([_, grade]) => grade !== '')
                .map(([subjectCode, grade]) => ({
                    student_id: foundStudent._id,
                    course_code: subjectCode,
                    grade: grade as number,
                    term: selectedTerm,
                    academic_year: new Date().getFullYear().toString(),
                    instructor_id: user._id || user.id
                }));

            // Save each grade
            for (const gradeData of gradesToSave) {
                await studentsAPI.saveGrade(gradeData);
            }

            alert('Grades saved successfully!');
        } catch (err) {
            console.error('Error saving grades:', err);
            alert('Error saving grades. Please try again.');
        }
    };

    // Subject Management Functions
    const handleSubjectSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingSubject) {
                // Update existing subject
                await coursesAPI.update(editingSubject.code, subjectForm);
                alert('Subject updated successfully!');
            } else {
                // Create new subject
                await coursesAPI.create(subjectForm);
                alert('Subject added successfully!');
            }
            // Reset form and refresh data
            setSubjectForm({
                code: '',
                title: '',
                units: 3.0,
                course_type: 'IT',
                prerequisites: '',
                description: ''
            });
            setEditingSubject(null);
            setShowSubjectModal(false);
            // Refresh courses
            const coursesData = await coursesAPI.getAll();
            setCourses(coursesData);
        } catch (err: any) {
            console.error('Error saving subject:', err);
            alert(err.message || 'Error saving subject. Please try again.');
        }
    };

    const handleEditSubject = (subject: any) => {
        setEditingSubject(subject);
        setSubjectForm({
            code: subject.code,
            title: subject.title,
            units: subject.units,
            course_type: subject.course_type || 'IT',
            prerequisites: subject.prerequisites || '',
            description: subject.description || ''
        });
        setShowSubjectModal(true);
    };

    const handleDeleteSubject = async (code: string) => {
        if (!confirm('Are you sure you want to delete this subject?')) return;
        try {
            await coursesAPI.delete(code);
            alert('Subject deleted successfully!');
            // Refresh courses
            const coursesData = await coursesAPI.getAll();
            setCourses(coursesData);
        } catch (err: any) {
            console.error('Error deleting subject:', err);
            alert(err.message || 'Error deleting subject. Please try again.');
        }
    };

    const openAddSubjectModal = () => {
        setEditingSubject(null);
        setSubjectForm({
            code: '',
            title: '',
            units: 3.0,
            course_type: 'IT',
            prerequisites: '',
            description: ''
        });
        setShowSubjectModal(true);
    };

    const navLinks = [ 
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Main' }, 
        { id: 'evaluate', label: 'Evaluate / Grade', icon: ClipboardCheck, group: 'Main' }, 
        { id: 'subjects', label: 'Manage Subjects', icon: BookOpen, group: 'Main' },
        { id: 'reports', label: 'AI Reports', icon: BarChart3, group: 'Main' }, 
        { id: 'enrollment', label: 'Enrollment', icon: UserPlus, group: 'Main' }, 
        { id: 'monitoring', label: 'Student Monitoring', icon: Users, group: 'Main' }, 
        { id: 'exams', label: 'AI Exam Generator', icon: Bot, group: 'Tools' }, 
        { id: 'messages', label: 'Admin Messages', icon: MessageSquare, group: 'Tools', badge: true }, 
    ]; 

    return ( 
        <div style={{ 
            display: 'flex', 
            minHeight: '100vh', 
            background: '#fdfaf7', 
            fontFamily: "'DM Sans', sans-serif", 
            color: '#1e1b4b' 
        }}> 
            <style> 
                {` 
                    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
                    
                    :root { 
                        --sw: 280px; 
                        --th: 64px; 
                        --p500: #7c3aed; 
                        --p600: #6d28d9; 
                        --p700: #5b21b6;
                        --p800: #4c1d95;
                        --p900: #1e1b4b;
                        --g50: #f8fafc;
                        --g100: #f1f5f9;
                        --g200: #e2e8f0;
                        --g300: #cbd5e1;
                        --g400: #94a3b8;
                        --g500: #64748b;
                        --mag: #db2777;
                        --fast: 0.2s;
                        --sh1: 0 4px 12px rgba(0, 0, 0, 0.05);
                        --sh2: 0 10px 30px -10px rgba(124, 58, 237, 0.2);
                    } 
                    
                    @keyframes fadeIn { 
                        from { opacity: 0; transform: translateY(10px); } 
                        to { opacity: 1; transform: translateY(0); } 
                    } 

                    .sidebar { 
                        width: var(--sw); 
                        background: white;
                        border-right: 1.5px solid var(--g200);
                        display: flex; 
                        flex-direction: column; 
                        position: fixed; 
                        top: 0; 
                        bottom: 0; 
                        left: 0; 
                        z-index: 300; 
                        transition: all 0.3s ease;
                        padding: 24px;
                    } 

                    .nav-group-label {
                        font-size: 0.7rem;
                        font-weight: 700;
                        color: var(--g400);
                        text-transform: uppercase;
                        letter-spacing: 1.2px;
                        margin-bottom: 12px;
                        margin-top: 16px;
                    }

                    .nav-link { 
                        display: flex; 
                        align-items: center; 
                        gap: 12px; 
                        padding: 12px 16px; 
                        border-radius: 12px;
                        color: var(--g500);
                        font-size: 0.9rem;
                        font-weight: 600;
                        cursor: pointer; 
                        transition: all var(--fast);
                        border: none; 
                        background: none; 
                        width: 100%;
                        text-align: left; 
                        margin-bottom: 4px; 
                    } 

                    .nav-link:hover { 
                        background: var(--g50);
                        color: var(--p600);
                    } 

                    .nav-link.active { 
                        background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
                        color: var(--p600);
                    } 

                    .tool-grid { 
                        display: grid; 
                        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
                        gap: 20px; 
                    } 

                    .tool-card { 
                        background: white; 
                        border: 1.5px solid var(--g200);
                        border-radius: 20px; 
                        padding: 24px;
                        transition: all 0.3s ease;
                    } 

                    .tool-card:hover { 
                        transform: translateY(-5px);
                        box-shadow: var(--sh2);
                        border-color: #ddd6fe;
                    } 

                    .tool-icon { 
                        width: 48px; 
                        height: 48px; 
                        border-radius: 14px; 
                        display: flex; 
                        align-items: center; 
                        justify-content: center; 
                        margin-bottom: 16px;
                        font-size: 1.25rem;
                    } 

                    .ti-purple { background: #f5f3ff; color: #7c3aed; }
                    .ti-amber { background: #fffbeb; color: #f59e0b; }
                    .ti-teal { background: #f0fdfa; color: #0d9488; }
                    .ti-blue { background: #eff6ff; color: #2563eb; }
                    .ti-rose { background: #fff1f2; color: #e11d48; }
                    .ti-green { background: #f0fdf4; color: #16a34a; }

                    .tool-head { 
                        font-family: 'Plus Jakarta Sans', sans-serif;
                        font-weight: 800;
                        font-size: 1.1rem;
                        color: var(--p900);
                        margin-bottom: 8px;
                    } 

                    .tool-body { 
                        font-size: 0.85rem; 
                        color: var(--g500);
                        line-height: 1.6; 
                        margin-bottom: 20px;
                    } 

                    .btn { 
                        padding: 10px 20px; 
                        border-radius: 12px; 
                        font-weight: 700;
                        font-size: 0.85rem;
                        cursor: pointer; 
                        display: flex; 
                        align-items: center; 
                        justify-content: center; 
                        gap: 8px; 
                        border: none; 
                        transition: all 0.2s; 
                    } 

                    .btn-primary { 
                        background: var(--p600);
                        color: white; 
                    } 

                    .btn-primary:hover { 
                        background: var(--p700);
                        box-shadow: 0 4px 12px rgba(109, 40, 217, 0.3);
                    } 

                    .btn-ghost {
                        background: var(--g100);
                        color: var(--g500);
                    }

                    .btn-signout {
                        width: 100%;
                        padding: 12px;
                        background: white;
                        border: 1.5px solid #fee2e2;
                        border-radius: 12px;
                        color: #dc2626;
                        font-size: 0.85rem;
                        font-weight: 700;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 8px;
                        transition: all var(--fast);
                        margin-top: 12px;
                    }

                    .btn-signout:hover {
                        background: #fef2f2;
                    }

                    .search-input {
                        width: 100%;
                        padding: 12px 16px;
                        border-radius: 12px;
                        border: 1.5px solid var(--g200);
                        font-family: inherit;
                        font-size: 14px;
                        outline: none;
                        transition: all 0.2s;
                        background: white;
                    }

                    .search-input:focus {
                        border-color: #7c3aed;
                    }

                    @media (max-width: 768px) { 
                        .sidebar { transform: translateX(-100%); } 
                        .sidebar.open { transform: translateX(0); } 
                        .main-wrap { margin-left: 0 !important; } 
                        .topbar { left: 0 !important; }
                        .mob-toggle { display: block !important; }
                    } 
                `} 
            </style> 

            <Particles /> 

            {/* Sidebar */} 
            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}> 
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}> 
                    <img src="/icon&logo/logo.png" alt="JMC Logo" style={{ width: '44px', height: '44px', borderRadius: '12px' }} /> 
                    <div>
                        <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '1.25rem', color: '#1e1b4b', lineHeight: 1 }}>EvalTrack</div> 
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, marginTop: '2px' }}>Instructor Portal</div> 
                    </div>
                </div> 

                <div style={{ flex: 1 }}> 
                    {['Main', 'Tools'].map(group => ( 
                        <div key={group} style={{ marginBottom: '24px' }}> 
                            <div className="nav-group-label">{group}</div> 
                            {navLinks.filter(l => l.group === group).map(link => ( 
                                <button 
                                    key={link.id} 
                                    className={`nav-link ${activeSection === link.id ? 'active' : ''}`} 
                                    onClick={() => setActiveSection(link.id as Section)} 
                                > 
                                    <span className="ni"><link.icon size={18} /></span> 
                                    <span>{link.label}</span> 
                                    {link.badge && <span style={{ marginLeft: 'auto', width: '6px', height: '6px', background: '#ef4444', borderRadius: '50%' }}></span>} 
                                </button> 
                            ))} 
                        </div> 
                    ))} 
                </div> 

                <div style={{ marginTop: 'auto', paddingTop: '20px' }}> 
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#f8fafc', borderRadius: '14px', marginBottom: '12px' }}> 
                        <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #7c3aed, #db2777)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, flexShrink: 0 }}>{user.name?.charAt(0) || 'J'}</div> 
                        <div style={{ overflow: 'hidden' }}> 
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e1b4b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name || 'Jerwin Carreon'}</div> 
                            <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600 }}>Instructor / Prg. Head</div> 
                        </div> 
                    </div> 
                    <button 
                        onClick={handleLogout}
                        className="btn-signout"
                    > 
                        <LogOut size={18} /> Sign Out 
                    </button> 
                </div> 
            </aside> 

            {/* Topbar */} 
            <header style={{ 
                position: 'fixed', 
                top: 0, 
                left: '280px', 
                right: 0, 
                height: '64px', 
                background: 'rgba(255, 255, 255, 0.95)', 
                backdropFilter: 'blur(10px)', 
                borderBottom: '1.5px solid #e2e8f0', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                padding: '0 32px', 
                zIndex: 200 
            }} className="topbar"> 
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}> 
                    <button style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'none' }} className="mob-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}> 
                        <Menu size={20} /> 
                    </button> 
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b' }}> 
                        <span style={{ fontWeight: 600 }}>JMC</span> 
                        <ChevronRight size={14} color="#94a3b8" /> 
                        <span style={{ fontWeight: 800, color: '#1e1b4b' }}>{activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}</span> 
                    </div> 
                </div> 
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}> 
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'white', borderRadius: '50px', border: '1.5px solid #e2e8f0', fontSize: '0.8rem', fontWeight: 700 }}> 
                        <span style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 8px rgba(16, 185, 129, 0.4)' }}></span> 
                        <span>{user.name?.split(' ')[0] || 'Instructor'}</span> 
                    </div> 
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8' }}>{currentTime}</div> 
                </div> 
            </header> 

            {/* Main Content */} 
            <main style={{ marginLeft: '280px', padding: '32px', paddingTop: '96px', maxWidth: '1200px' }} className="main-wrap"> 
                {activeSection === 'dashboard' && ( 
                    <div style={{ animation: 'fadeIn 0.4s ease-out' }}> 
                        <div style={{ marginBottom: '32px' }}> 
                            <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '1.75rem', fontWeight: 800, color: '#1e1b4b', letterSpacing: '-0.02em' }}>Instructor AI Tooling</h1> 
                            <p style={{ fontSize: '0.95rem', color: '#64748b', marginTop: '4px' }}>Quick-access AI assistants for Program Heads at Jose Maria College Foundation, Inc.</p> 
                        </div> 

                        <div className="tool-grid"> 
                            <ToolCard 
                                icon={Calendar} 
                                iconBg="#7c3aed" 
                                title="Dean Scheduling" 
                                description="Automate meeting coordination with Dean's schedule using AI-powered planning." 
                                buttonText="Schedule Meeting" 
                                onClick={() => {}} 
                            /> 
                            <ToolCard 
                                icon={BookOpen} 
                                iconBg="#f59e0b" 
                                title="Curriculum Resources" 
                                description="Get curated links to teaching materials, syllabi, and reference books for your subjects." 
                                buttonText="Find Materials" 
                                onClick={() => {}} 
                            /> 
                            <ToolCard 
                                icon={Trophy} 
                                iconBg="#10b981" 
                                title="Teaching Goal Coach" 
                                description="Set and track professional teaching goals, class performance targets, and curriculum milestones." 
                                buttonText="Set Goals" 
                                onClick={() => {}} 
                            /> 
                            <ToolCard 
                                icon={Wand2} 
                                iconBg="#db2777" 
                                title="AI Exam Generator" 
                                description="Paste a topic or syllabus block and instantly generate quizzes, MCQs, and rubrics." 
                                buttonText="Generate Exam" 
                                onClick={() => {}} 
                            /> 
                        </div> 
                    </div> 
                )} 

                {activeSection === 'evaluate' && ( 
                    <div style={{ padding: '32px', animation: 'fadeIn 0.4s ease-out' }}> 
                        <div style={{ marginBottom: '32px' }}> 
                            <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#1e1a48', marginBottom: '8px' }}>Evaluate & Grade</h1> 
                            <p style={{ fontSize: '15px', color: '#64748b' }}>Search a student → set semester → enter grades → sync AI automation</p> 
                        </div> 

                        {/* Step 1: Find Student */} 
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '24px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}> 
                            <div style={{ display: 'flex', gap: '16px', padding: '20px 24px', background: '#faf8ff', borderBottom: '1px solid #f0e6ff' }}> 
                                <div style={{ width: '32px', height: '32px', background: '#7c3aed', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px' }}>1</div> 
                                <div> 
                                    <div style={{ fontWeight: '700', color: '#1e1a48', fontSize: '16px' }}>Find Student</div> 
                                    <div style={{ fontSize: '13px', color: '#64748b' }}>Search by Student ID, Name, or Email</div>
                                </div> 
                            </div>
                            <div style={{ padding: '24px' }}>
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <div style={{ flex: 1, position: 'relative' }}>
                                        <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input 
                                            type="text" 
                                            className="search-input" 
                                            placeholder="Search by Student ID, Name, or Email..."
                                            style={{ paddingLeft: '44px', height: '48px', fontSize: '14px' }}
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleSearchStudent()}
                                        />
                                    </div>
                                    <button className="btn btn-primary" onClick={handleSearchStudent} style={{ height: '48px', padding: '0 24px' }}>
                                        {isSearching ? <RefreshCw size={18} className="animate-spin" /> : <Search size={18} />}
                                        <span>Search</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Step 2: Academic Configuration */} 
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '24px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}> 
                            <div style={{ display: 'flex', gap: '16px', padding: '20px 24px', background: '#faf8ff', borderBottom: '1px solid #f0e6ff' }}> 
                                <div style={{ width: '32px', height: '32px', background: '#7c3aed', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px' }}>2</div> 
                                <div> 
                                    <div style={{ fontWeight: '700', color: '#1e1a48', fontSize: '16px' }}>Academic Configuration</div> 
                                    <div style={{ fontSize: '13px', color: '#64748b' }}>Configure semester settings and synchronize student profile for evaluation</div>
                                </div> 
                            </div>
                            <div style={{ padding: '24px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                                    {/* Academic Term */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <Calendar size={16} color="#7c3aed" />
                                            Academic Term
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                                value={selectedTerm}
                                                onChange={(e) => setSelectedTerm(e.target.value)}
                                            >
                                                <option value="">Select Academic Term</option>
                                                <option value="1st Year - 1st Semester">1st Year - 1st Semester</option>
                                                <option value="1st Year - 2nd Semester">1st Year - 2nd Semester</option>
                                                <option value="2nd Year - 1st Semester">2nd Year - 1st Semester</option>
                                                <option value="2nd Year - 2nd Semester">2nd Year - 2nd Semester</option>
                                                <option value="3rd Year - 1st Semester">3rd Year - 1st Semester</option>
                                                <option value="3rd Year - 2nd Semester">3rd Year - 2nd Semester</option>
                                                <option value="Summer Term">Summer Term</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Program */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <School size={16} color="#7c3aed" />
                                            Program
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                            >
                                                <option value="">Select Program</option>
                                                {programs.map((p: any) => (
                                                    <option key={p.code} value={p.code}>{p.name}</option>
                                                ))}
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Year Level */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <BookOpen size={16} color="#7c3aed" />
                                            Year Level
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                            >
                                                <option value="">Select Year</option>
                                                <option>1st Year</option>
                                                <option>2nd Year</option>
                                                <option>3rd Year</option>
                                                <option>4th Year</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Student Type */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <User size={16} color="#7c3aed" />
                                            Student Type
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                            >
                                                <option value="">Select Type</option>
                                                <option>Regular</option>
                                                <option>Irregular</option>
                                                <option>Transferee</option>
                                                <option>Returnee</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button className="btn btn-primary" style={{ minWidth: '220px', height: '44px' }}>
                                        <RefreshCw size={18} />
                                        <span>Sync Profile & Load Subjects</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {foundStudent && (
                            <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.05)', animation: 'fadeIn 0.3s ease-out' }}>
                                <div style={{ padding: '24px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <div style={{ width: '48px', height: '48px', background: '#f5f3ff', color: '#7c3aed', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <User size={24} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: '800', fontSize: '18px' }}>{foundStudent.name}</div>
                                        <div style={{ fontSize: '13px', color: '#64748b' }}>ID: {foundStudent._id} • {foundStudent.program} • Year {foundStudent.year_level}</div>
                                        {foundStudent.email && (
                                            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{foundStudent.email}</div>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', flexDirection: 'column', alignItems: 'flex-end' }}>
                                        <div style={{ 
                                            padding: '4px 12px', 
                                            background: foundStudent.enrollment_status === 'active' ? '#ecfdf5' : '#f1f5f9', 
                                            color: foundStudent.enrollment_status === 'active' ? '#10b981' : '#64748b', 
                                            borderRadius: '20px', 
                                            fontSize: '12px', 
                                            fontWeight: '700',
                                            textTransform: 'capitalize'
                                        }}>
                                            {foundStudent.enrollment_status || 'Unknown'}
                                        </div>
                                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                                            GPA: {foundStudent.gpa?.toFixed(2) || '0.00'}
                                        </div>
                                    </div>
                                </div>

                                {/* Step 3: Grade Entry */}
                                <div style={{ padding: '24px', borderBottom: '1px solid #f1f5f9' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                                        <div style={{ width: '28px', height: '28px', background: '#7c3aed', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '12px' }}>3</div>
                                        <div>
                                            <div style={{ fontWeight: '700', color: '#1e1a48', fontSize: '15px' }}>Grade Entry</div>
                                            <div style={{ fontSize: '12px', color: '#64748b' }}>Enter grades for {selectedTerm}</div>
                                        </div>
                                    </div>

                                    {/* Subjects Table */}
                                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ background: '#f8fafc' }}>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Code</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Subject Title</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Units</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Prerequisite</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Grade</th>
                                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(curriculumData[selectedTerm] || []).map((subject, index) => {
                                                    const grade = studentGrades[subject.code] || '';
                                                    const status = getGradeStatus(grade);
                                                    return (
                                                        <tr key={subject.code} style={{ borderTop: '1px solid #e2e8f0', background: index % 2 === 0 ? 'white' : '#fafafa' }}>
                                                            <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: '600', color: '#1e1a48' }}>{subject.code}</td>
                                                            <td style={{ padding: '12px 16px', fontSize: '13px', color: '#475569' }}>{subject.title}</td>
                                                            <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b', textAlign: 'center' }}>{subject.units}</td>
                                                            <td style={{ padding: '12px 16px', fontSize: '12px', color: '#94a3b8' }}>{subject.prerequisite}</td>
                                                            <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                                                                <input
                                                                    type="number"
                                                                    min="1"
                                                                    max="100"
                                                                    step="1"
                                                                    placeholder="-"
                                                                    value={grade}
                                                                    onChange={(e) => handleGradeChange(subject.code, e.target.value)}
                                                                    style={{
                                                                        width: '70px',
                                                                        padding: '6px 8px',
                                                                        border: '1px solid #e2e8f0',
                                                                        borderRadius: '6px',
                                                                        fontSize: '13px',
                                                                        textAlign: 'center',
                                                                        fontWeight: '600',
                                                                        color: grade !== '' ? ((grade as number) >= 75 ? '#10b981' : '#ef4444') : '#64748b'
                                                                    }}
                                                                />
                                                            </td>
                                                            <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                                                                {grade !== '' && (
                                                                    <span style={{
                                                                        padding: '2px 8px',
                                                                        borderRadius: '10px',
                                                                        fontSize: '11px',
                                                                        fontWeight: '700',
                                                                        background: status === 'PASSED' ? '#ecfdf5' : '#fef2f2',
                                                                        color: status === 'PASSED' ? '#10b981' : '#ef4444'
                                                                    }}>
                                                                        {status}
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Action Buttons */}
                                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                                        <button className="btn" style={{ background: '#f1f5f9', color: '#475569' }} onClick={() => setFoundStudent(null)}>
                                            Cancel
                                        </button>
                                        <button 
                                            className="btn btn-primary" 
                                            style={{ minWidth: '180px' }}
                                            onClick={evaluateStudent}
                                            disabled={isEvaluating}
                                        >
                                            {isEvaluating ? <RefreshCw size={18} className="animate-spin" /> : <Bot size={18} />}
                                            <span>AI Evaluate</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Evaluation Report */}
                                {showEvaluation && evaluationReport && (
                                    <div style={{ padding: '24px', background: '#faf8ff' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                                            <div style={{ width: '28px', height: '28px', background: '#10b981', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '12px' }}>4</div>
                                            <div>
                                                <div style={{ fontWeight: '700', color: '#1e1a48', fontSize: '15px' }}>AI Evaluation Report</div>
                                                <div style={{ fontSize: '12px', color: '#64748b' }}>Academic analysis and recommendations</div>
                                            </div>
                                        </div>

                                        {/* Summary Cards */}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                                            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                                                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>GPA</div>
                                                <div style={{ fontSize: '24px', fontWeight: '800', color: '#1e1a48' }}>{evaluationReport.summary.gpa}</div>
                                            </div>
                                            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                                                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>Units Passed</div>
                                                <div style={{ fontSize: '24px', fontWeight: '800', color: '#10b981' }}>{evaluationReport.summary.totalUnitsPassed}</div>
                                            </div>
                                            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                                                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>Units Failed</div>
                                                <div style={{ fontSize: '24px', fontWeight: '800', color: '#ef4444' }}>{evaluationReport.summary.totalUnitsFailed}</div>
                                            </div>
                                            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                                                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>Standing</div>
                                                <div style={{ fontSize: '18px', fontWeight: '800', color: evaluationReport.summary.academicStanding === 'Regular' ? '#10b981' : evaluationReport.summary.academicStanding === 'Irregular' ? '#f59e0b' : '#ef4444' }}>
                                                    {evaluationReport.summary.academicStanding}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Failed Subjects */}
                                        {evaluationReport.failedSubjects.length > 0 && (
                                            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', marginBottom: '16px', border: '1px solid #fecaca' }}>
                                                <div style={{ fontSize: '13px', fontWeight: '700', color: '#dc2626', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span>⚠️</span> Failed Subjects (Must Retake)
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                    {evaluationReport.failedSubjects.map((s: any) => (
                                                        <span key={s.code} style={{ padding: '4px 10px', background: '#fef2f2', color: '#dc2626', borderRadius: '6px', fontSize: '12px', fontWeight: '600' }}>
                                                            {s.code} ({s.grade})
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Next Semester Recommendations */}
                                        {evaluationReport.nextSemester.subjects.length > 0 && (
                                            <div style={{ background: 'white', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
                                                <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e1a48', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <BookOpen size={16} color="#7c3aed" />
                                                    Recommended for {evaluationReport.nextSemester.term}
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    {evaluationReport.nextSemester.subjects.slice(0, 8).map((s: any) => (
                                                        <div key={s.code} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: '8px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                                <span style={{ fontSize: '12px', fontWeight: '700', color: '#1e1a48', minWidth: '80px' }}>{s.code}</span>
                                                                <span style={{ fontSize: '12px', color: '#475569' }}>{s.title}</span>
                                                            </div>
                                                            <span style={{ 
                                                                padding: '2px 8px', 
                                                                borderRadius: '10px', 
                                                                fontSize: '10px', 
                                                                fontWeight: '700',
                                                                background: s.status === 'REGULAR' ? '#ecfdf5' : s.status === 'RETAKE' ? '#fef3c7' : '#fef2f2',
                                                                color: s.status === 'REGULAR' ? '#10b981' : s.status === 'RETAKE' ? '#f59e0b' : '#ef4444'
                                                            }}>
                                                                {s.status}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Enrollment Advice */}
                                        <div style={{ background: '#f0fdf4', padding: '16px', borderRadius: '12px', border: '1px solid #bbf7d0', marginBottom: '16px' }}>
                                            <div style={{ fontSize: '13px', fontWeight: '700', color: '#166534', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Lightbulb size={16} />
                                                AI Enrollment Advice
                                            </div>
                                            <div style={{ fontSize: '13px', color: '#15803d' }}>{evaluationReport.enrollmentAdvice}</div>
                                        </div>

                                        {/* Save Button */}
                                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                            <button 
                                                className="btn btn-primary" 
                                                style={{ minWidth: '160px' }}
                                                onClick={saveGrades}
                                            >
                                                <CheckCircle2 size={18} />
                                                <span>Save Grades</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div> 
                )}

                {activeSection === 'subjects' && (
                    <div style={{ padding: '32px', animation: 'fadeIn 0.4s ease-out' }}>
                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                            <div>
                                <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#1e1a48', marginBottom: '8px' }}>Manage Subjects</h1>
                                <p style={{ fontSize: '15px', color: '#64748b' }}>Add, edit, or delete curriculum subjects</p>
                            </div>
                            <button
                                onClick={openAddSubjectModal}
                                style={{
                                    padding: '12px 24px',
                                    background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <span style={{ fontSize: '18px' }}>+</span>
                                Add Subject
                            </button>
                        </div>

                        {/* Subjects Table */}
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc' }}>
                                        <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Code</th>
                                        <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Title</th>
                                        <th style={{ padding: '16px', textAlign: 'center', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Units</th>
                                        <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Type</th>
                                        <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Prerequisites</th>
                                        <th style={{ padding: '16px', textAlign: 'center', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {courses.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} style={{ padding: '48px', textAlign: 'center', color: '#94a3b8' }}>
                                                <BookOpen size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                                                <p>No subjects found. Add your first subject!</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        courses.map((course, index) => (
                                            <tr key={course.code} style={{ borderTop: '1px solid #e2e8f0', background: index % 2 === 0 ? 'white' : '#fafafa' }}>
                                                <td style={{ padding: '16px', fontSize: '13px', fontWeight: '600', color: '#1e1a48' }}>{course.code}</td>
                                                <td style={{ padding: '16px', fontSize: '13px', color: '#475569' }}>{course.title}</td>
                                                <td style={{ padding: '16px', fontSize: '13px', color: '#64748b', textAlign: 'center' }}>{course.units}</td>
                                                <td style={{ padding: '16px', fontSize: '13px', color: '#64748b' }}>
                                                    <span style={{
                                                        padding: '4px 8px',
                                                        borderRadius: '6px',
                                                        fontSize: '11px',
                                                        fontWeight: '600',
                                                        background: course.course_type?.startsWith('IT') ? '#ede9fe' : '#f1f5f9',
                                                        color: course.course_type?.startsWith('IT') ? '#7c3aed' : '#64748b'
                                                    }}>
                                                        {course.course_type || 'IT'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '16px', fontSize: '12px', color: '#94a3b8' }}>{course.prerequisites || '-'}</td>
                                                <td style={{ padding: '16px', textAlign: 'center' }}>
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                        <button
                                                            onClick={() => handleEditSubject(course)}
                                                            style={{
                                                                padding: '6px 12px',
                                                                background: '#f1f5f9',
                                                                border: 'none',
                                                                borderRadius: '6px',
                                                                fontSize: '12px',
                                                                fontWeight: '600',
                                                                color: '#475569',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteSubject(course.code)}
                                                            style={{
                                                                padding: '6px 12px',
                                                                background: '#fef2f2',
                                                                border: 'none',
                                                                borderRadius: '6px',
                                                                fontSize: '12px',
                                                                fontWeight: '600',
                                                                color: '#ef4444',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Subject Modal */}
                {showSubjectModal && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '20px'
                    }}>
                        <div style={{
                            background: 'white',
                            borderRadius: '16px',
                            width: '100%',
                            maxWidth: '500px',
                            maxHeight: '90vh',
                            overflow: 'auto'
                        }}>
                            <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0' }}>
                                <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e1a48', margin: 0 }}>
                                    {editingSubject ? 'Edit Subject' : 'Add New Subject'}
                                </h2>
                            </div>
                            <form onSubmit={handleSubjectSubmit} style={{ padding: '24px' }}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Subject Code *</label>
                                    <input
                                        type="text"
                                        value={subjectForm.code}
                                        onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                                        placeholder="e.g., IT 101"
                                        required
                                        disabled={!!editingSubject}
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '8px',
                                            fontSize: '14px',
                                            background: editingSubject ? '#f1f5f9' : 'white'
                                        }}
                                    />
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Subject Title *</label>
                                    <input
                                        type="text"
                                        value={subjectForm.title}
                                        onChange={(e) => setSubjectForm({ ...subjectForm, title: e.target.value })}
                                        placeholder="e.g., Introduction to Computing"
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '8px',
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Units *</label>
                                        <input
                                            type="number"
                                            min="0.5"
                                            max="10"
                                            step="0.5"
                                            value={subjectForm.units}
                                            onChange={(e) => setSubjectForm({ ...subjectForm, units: parseFloat(e.target.value) })}
                                            required
                                            style={{
                                                width: '100%',
                                                padding: '10px 12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Course Type</label>
                                        <select
                                            value={subjectForm.course_type}
                                            onChange={(e) => setSubjectForm({ ...subjectForm, course_type: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '10px 12px',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                fontSize: '14px',
                                                background: 'white'
                                            }}
                                        >
                                            <option value="GE">GE (General Education)</option>
                                            <option value="IT">IT (Core Subject)</option>
                                            <option value="IT Elect">IT Elective</option>
                                            <option value="NSTP">NSTP</option>
                                            <option value="PE">PE</option>
                                            <option value="SF">Student Formation</option>
                                            <option value="CAP">Capstone</option>
                                            <option value="SP">Special</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Prerequisites</label>
                                    <input
                                        type="text"
                                        value={subjectForm.prerequisites}
                                        onChange={(e) => setSubjectForm({ ...subjectForm, prerequisites: e.target.value })}
                                        placeholder="e.g., IT 101 or leave blank if none"
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '8px',
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Description</label>
                                    <textarea
                                        value={subjectForm.description}
                                        onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
                                        placeholder="Brief description of the subject"
                                        rows={3}
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '8px',
                                            fontSize: '14px',
                                            resize: 'vertical'
                                        }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                    <button
                                        type="button"
                                        onClick={() => setShowSubjectModal(false)}
                                        style={{
                                            padding: '10px 20px',
                                            background: '#f1f5f9',
                                            border: 'none',
                                            borderRadius: '8px',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            color: '#475569',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        style={{
                                            padding: '10px 20px',
                                            background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                                            border: 'none',
                                            borderRadius: '8px',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            color: 'white',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {editingSubject ? 'Update Subject' : 'Add Subject'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {activeSection === 'reports' && (
                    <div style={{ padding: '32px', animation: 'fadeIn 0.4s ease-out' }}>
                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                            <div>
                                <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#1e1a48', marginBottom: '8px' }}>AI Evaluation Reports</h1>
                                <p style={{ fontSize: '15px', color: '#64748b' }}>Performance flags, AI insights, and enrollment forecasts</p>
                            </div>
                            <div style={{ padding: '8px 16px', background: '#f1f5f9', borderRadius: '20px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
                                0 RECORDS
                            </div>
                        </div>

                        {/* Student Selection Card */}
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}>
                            {/* Card Header */}
                            <div style={{ padding: '24px 24px 16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                    <BarChart3 size={20} color="#7c3aed" />
                                    <span style={{ fontWeight: '700', color: '#1e1a48', fontSize: '16px' }}>Student Selection</span>
                                </div>
                                <p style={{ fontSize: '13px', color: '#64748b', marginLeft: '30px' }}>Select a student to view detailed reports and recommendations</p>
                            </div>

                            {/* Filters Grid */}
                            <div style={{ padding: '0 24px 24px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                    {/* Program */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <School size={16} color="#7c3aed" />
                                            Program
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                            >
                                                <option value="">Select Program</option>
                                                {programs.map((p: any) => (
                                                    <option key={p.code} value={p.code}>{p.name}</option>
                                                ))}
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Semester */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <Calendar size={16} color="#7c3aed" />
                                            Semester
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                            >
                                                <option value="">Select Semester</option>
                                                <option>1st Semester</option>
                                                <option>2nd Semester</option>
                                                <option>Summer</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Year Level */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <BookOpen size={16} color="#7c3aed" />
                                            Year Level
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                            >
                                                <option value="">Select Year Level</option>
                                                <option>1st Year</option>
                                                <option>2nd Year</option>
                                                <option>3rd Year</option>
                                                <option>4th Year</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Student Type */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <User size={16} color="#7c3aed" />
                                            Student Type
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                            >
                                                <option value="">Select Type</option>
                                                <option>Regular</option>
                                                <option>Irregular</option>
                                                <option>Transferee</option>
                                                <option>Returnee</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                </div>

                                {/* Search Row */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    {/* Student Search */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <Search size={16} color="#7c3aed" />
                                            Student Search
                                        </label>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <div style={{ flex: 1, position: 'relative' }}>
                                                <input 
                                                    type="text" 
                                                    className="search-input" 
                                                    placeholder="Search by ID, Name, or Email..."
                                                    style={{ height: '44px', fontSize: '14px' }}
                                                />
                                            </div>
                                            <button className="btn btn-primary" style={{ width: '44px', height: '44px', padding: '0', minWidth: '44px' }}>
                                                <Search size={18} />
                                            </button>
                                        </div>
                                    </div>
                                    {/* Selected Student */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <User size={16} color="#7c3aed" />
                                            Selected Student
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                            >
                                                <option value="">Select Student</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeSection === 'enrollment' && (
                    <div style={{ padding: '32px', animation: 'fadeIn 0.4s ease-out' }}>
                        {/* Header */}
                        <div style={{ marginBottom: '32px' }}>
                            <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#1e1a48', marginBottom: '8px' }}>Enrollment Process</h1>
                            <p style={{ fontSize: '15px', color: '#64748b' }}>Student enrollment with AI recommendations and ADD/DROP functionality</p>
                        </div>

                        {/* Select Student Card */}
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '24px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}>
                            {/* Card Header */}
                            <div style={{ padding: '24px 24px 16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                    <UserPlus size={20} color="#7c3aed" />
                                    <span style={{ fontWeight: '700', color: '#1e1a48', fontSize: '16px' }}>Select Student</span>
                                </div>
                                <p style={{ fontSize: '13px', color: '#64748b', marginLeft: '30px' }}>Choose a student to process enrollment</p>
                            </div>

                            {/* Search */}
                            <div style={{ padding: '0 24px 24px' }}>
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <div style={{ flex: 1, position: 'relative' }}>
                                        <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input 
                                            type="text" 
                                            className="search-input" 
                                            placeholder="Search by Student ID, Name, or Email..."
                                            style={{ paddingLeft: '44px', height: '48px', fontSize: '14px' }}
                                        />
                                    </div>
                                    <button className="btn btn-primary" style={{ height: '48px', padding: '0 24px' }}>
                                        <Search size={18} />
                                        <span>Search</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Enrollment History Card */}
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}>
                            {/* Card Header */}
                            <div style={{ padding: '24px 24px 16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                    <RefreshCw size={20} color="#7c3aed" />
                                    <span style={{ fontWeight: '700', color: '#1e1a48', fontSize: '16px' }}>Enrollment History</span>
                                </div>
                                <p style={{ fontSize: '13px', color: '#64748b', marginLeft: '30px' }}>Recent enrollment transactions</p>
                            </div>

                            {/* Table */}
                            <div style={{ padding: '0 24px 24px' }}>
                                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                                    {/* Table Header */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 120px 120px 120px 100px 100px 100px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                        {['Student ID', 'Name', 'Semester', 'Subjects Added', 'Subjects Dropped', 'Total Units', 'Date', 'Status'].map((header, idx) => (
                                            <div key={header} style={{ padding: '14px 16px', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', borderRight: idx < 7 ? '1px solid #e2e8f0' : 'none' }}>
                                                {header}
                                            </div>
                                        ))}
                                    </div>
                                    {/* Empty State */}
                                    <div style={{ padding: '60px 24px', textAlign: 'center', color: '#94a3b8' }}>
                                        <div style={{ width: '48px', height: '48px', margin: '0 auto 16px', background: '#f1f5f9', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <RefreshCw size={24} color="#94a3b8" />
                                        </div>
                                        <p style={{ fontSize: '14px', color: '#64748b' }}>No history found</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeSection === 'monitoring' && (
                    <div style={{ padding: '32px', animation: 'fadeIn 0.4s ease-out' }}>
                        {/* Header */}
                        <div style={{ marginBottom: '32px' }}>
                            <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#1e1a48', marginBottom: '8px' }}>Student Monitoring Dashboard</h1>
                            <p style={{ fontSize: '15px', color: '#64748b' }}>Track student enrollment status, academic progress, and subject enrollment history</p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '20px', height: '20px', background: '#ef4444', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', fontWeight: '700' }}>!</div>
                                <span style={{ color: '#dc2626', fontSize: '14px' }}>{error}</span>
                                <button onClick={loadData} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#dc2626', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>Retry</button>
                            </div>
                        )}

                        {/* Student Filter & Selection Card */}
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '24px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}>
                            {/* Card Header */}
                            <div style={{ padding: '24px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                        <Users size={20} color="#7c3aed" />
                                        <span style={{ fontWeight: '700', color: '#1e1a48', fontSize: '16px' }}>Student Filter & Selection</span>
                                    </div>
                                    <p style={{ fontSize: '13px', color: '#64748b', marginLeft: '30px' }}>Filter students by various criteria and select for detailed monitoring</p>
                                </div>
                                <button 
                                    className="btn" 
                                    style={{ background: '#10b981', color: 'white', height: '40px', padding: '0 20px', fontSize: '13px' }}
                                    onClick={loadData}
                                    disabled={loading}
                                >
                                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                                    <span>Refresh Data</span>
                                </button>
                            </div>

                            {/* Filters */}
                            <div style={{ padding: '0 24px 24px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                    {/* Program */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <School size={16} color="#7c3aed" />
                                            Program
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                                value={filters.program}
                                                onChange={(e) => setFilters({...filters, program: e.target.value})}
                                            >
                                                <option value="">All Programs</option>
                                                {programs.map((p: any) => (
                                                    <option key={p.code} value={p.code}>{p.name}</option>
                                                ))}
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Year Level */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <BookOpen size={16} color="#7c3aed" />
                                            Year Level
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                                value={filters.yearLevel}
                                                onChange={(e) => setFilters({...filters, yearLevel: e.target.value})}
                                            >
                                                <option value="">All Years</option>
                                                <option value="1">1st Year</option>
                                                <option value="2">2nd Year</option>
                                                <option value="3">3rd Year</option>
                                                <option value="4">4th Year</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Academic Year */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <Calendar size={16} color="#7c3aed" />
                                            Academic Year
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                                value={filters.academicYear}
                                                onChange={(e) => setFilters({...filters, academicYear: e.target.value})}
                                            >
                                                <option value="">All Years</option>
                                                <option value="2024-2025">2024-2025</option>
                                                <option value="2023-2024">2023-2024</option>
                                                <option value="2022-2023">2022-2023</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                    {/* Enrollment Status */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <CheckCircle2 size={16} color="#7c3aed" />
                                            Enrollment Status
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <select 
                                                className="search-input"
                                                style={{ appearance: 'none', height: '44px', backgroundColor: '#fafafa' }}
                                                value={filters.enrollmentStatus}
                                                onChange={(e) => setFilters({...filters, enrollmentStatus: e.target.value})}
                                            >
                                                <option value="">All Status</option>
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                                <option value="graduated">Graduated</option>
                                                <option value="dropped">Dropped</option>
                                            </select>
                                            <ChevronDown size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }} />
                                        </div>
                                    </div>
                                    {/* Search Student */}
                                    <div>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#1e1a48', marginBottom: '10px' }}>
                                            <Search size={16} color="#7c3aed" />
                                            Search Student
                                        </label>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <div style={{ flex: 1, position: 'relative' }}>
                                                <input 
                                                    type="text" 
                                                    className="search-input" 
                                                    placeholder="Search by ID, Name, or Email..."
                                                    style={{ height: '44px', fontSize: '14px' }}
                                                    value={filters.search}
                                                    onChange={(e) => setFilters({...filters, search: e.target.value})}
                                                />
                                            </div>
                                            <button className="btn btn-primary" style={{ width: '44px', height: '44px', padding: '0', minWidth: '44px' }}>
                                                <Search size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Student List Card */}
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '24px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}>
                            {/* Card Header */}
                            <div style={{ padding: '24px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                        <Users size={20} color="#7c3aed" />
                                        <span style={{ fontWeight: '700', color: '#1e1a48', fontSize: '16px' }}>Student List</span>
                                    </div>
                                    <p style={{ fontSize: '13px', color: '#64748b', marginLeft: '30px' }}>Click on a student to view detailed enrollment information</p>
                                </div>
                                <div style={{ padding: '6px 14px', background: '#f1f5f9', borderRadius: '20px', fontSize: '12px', fontWeight: '700', color: '#64748b' }}>
                                    {students.length} STUDENTS
                                </div>
                            </div>

                            {/* Student Table */}
                            {loading ? (
                                <div style={{ padding: '60px 24px', textAlign: 'center' }}>
                                    <div style={{ width: '40px', height: '40px', margin: '0 auto 16px', border: '3px solid #f1f5f9', borderTop: '3px solid #7c3aed', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                    <p style={{ fontSize: '14px', color: '#64748b' }}>Loading student data from<br/>database...</p>
                                </div>
                            ) : students.length === 0 ? (
                                <div style={{ padding: '60px 24px', textAlign: 'center', color: '#94a3b8' }}>
                                    <Users size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
                                    <p style={{ fontSize: '14px', color: '#64748b' }}>No students found</p>
                                </div>
                            ) : (
                                <div style={{ padding: '0 24px 24px' }}>
                                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 150px 100px 120px 100px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                            {['Student ID', 'Name', 'Program', 'Year', 'Status', 'GPA'].map((header, idx) => (
                                                <div key={header} style={{ padding: '14px 16px', fontSize: '12px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', borderRight: idx < 5 ? '1px solid #e2e8f0' : 'none' }}>
                                                    {header}
                                                </div>
                                            ))}
                                        </div>
                                        {students.slice(0, 10).map((student: any, idx: number) => {
                                            const studentUser = users.find((u: any) => u._id === student.user_id);
                                            const program = programs.find((p: any) => p.code === student.program_code);
                                            return (
                                                <div key={student._id} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 150px 100px 120px 100px', borderBottom: idx < students.length - 1 ? '1px solid #f1f5f9' : 'none', cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                                                    <div style={{ padding: '14px 16px', fontSize: '13px', color: '#1e1a48', fontWeight: '600' }}>{student._id}</div>
                                                    <div style={{ padding: '14px 16px', fontSize: '13px', color: '#1e1a48' }}>{studentUser?.name || 'N/A'}</div>
                                                    <div style={{ padding: '14px 16px', fontSize: '13px', color: '#64748b' }}>{program?.name || student.program_code}</div>
                                                    <div style={{ padding: '14px 16px', fontSize: '13px', color: '#64748b' }}>{student.year_level}</div>
                                                    <div style={{ padding: '14px 16px' }}>
                                                        <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', background: student.enrollment_status === 'active' ? '#ecfdf5' : '#f1f5f9', color: student.enrollment_status === 'active' ? '#10b981' : '#64748b', textTransform: 'capitalize' }}>
                                                            {student.enrollment_status}
                                                        </span>
                                                    </div>
                                                    <div style={{ padding: '14px 16px', fontSize: '13px', color: '#64748b', fontWeight: '600' }}>{student.gpa?.toFixed(2) || '0.00'}</div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Monitoring Statistics Card */}
                        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)' }}>
                            {/* Card Header */}
                            <div style={{ padding: '24px 24px 16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                    <BarChart3 size={20} color="#7c3aed" />
                                    <span style={{ fontWeight: '700', color: '#1e1a48', fontSize: '16px' }}>Monitoring Statistics</span>
                                </div>
                                <p style={{ fontSize: '13px', color: '#64748b', marginLeft: '30px' }}>Overview of student enrollment statistics</p>
                            </div>

                            {/* Stats Grid */}
                            <div style={{ padding: '0 24px 24px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                                    {[
                                        { label: 'Total Students', value: students.length, icon: Users },
                                        { label: 'Active', value: students.filter((s: any) => s.enrollment_status === 'active').length, icon: CheckCircle2 },
                                        { label: 'Inactive', value: students.filter((s: any) => s.enrollment_status === 'inactive').length, icon: User },
                                        { label: 'Graduated', value: students.filter((s: any) => s.enrollment_status === 'graduated').length, icon: Trophy },
                                    ].map((stat, idx) => (
                                        <div key={idx} style={{ background: '#fafafa', borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                                            <div style={{ width: '48px', height: '48px', background: '#7c3aed', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                                <stat.icon size={24} />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '24px', fontWeight: '800', color: '#1e1a48' }}>{stat.value}</div>
                                                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>{stat.label}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Add spin animation */}
                        <style>{`
                            @keyframes spin {
                                from { transform: rotate(0deg); }
                                to { transform: rotate(360deg); }
                            }
                        `}</style>
                    </div>
                )}

                {activeSection === 'exams' && (
                    <div style={{ padding: '32px', animation: 'fadeIn 0.4s ease-out', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: 'calc(100vh - 64px)' }}>
                        {/* AI Exam Generator Card */}
                        <div style={{ 
                            background: 'white', 
                            borderRadius: '24px', 
                            boxShadow: '0 8px 40px rgba(0,0,0,0.08)', 
                            padding: '60px 80px', 
                            marginTop: '60px',
                            textAlign: 'center',
                            maxWidth: '600px',
                            width: '100%',
                            border: '1px solid rgba(0,0,0,0.05)'
                        }}>
                            {/* Icon */}
                            <div style={{ 
                                width: '80px', 
                                height: '80px', 
                                margin: '0 auto 32px',
                                background: 'linear-gradient(135deg, #7c3aed, #4a0d8f)',
                                borderRadius: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 24px rgba(124, 58, 237, 0.3)'
                            }}>
                                <Wand2 size={40} color="white" />
                            </div>

                            {/* Title */}
                            <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1e1a48', marginBottom: '16px' }}>
                                AI Exam & Quiz Generator
                            </h1>

                            {/* Description */}
                            <p style={{ fontSize: '15px', color: '#64748b', lineHeight: '1.7', marginBottom: '32px', maxWidth: '480px', margin: '0 auto 32px' }}>
                                Paste any syllabus topic, chapter title, or learning objective.
                                The AI will generate structured quizzes, MCQs, true/false sets,
                                essay prompts, and rubrics instantly.
                            </p>

                            {/* Launch Button */}
                            <button className="btn btn-primary" style={{ 
                                height: '52px', 
                                padding: '0 32px', 
                                fontSize: '15px',
                                borderRadius: '12px',
                                boxShadow: '0 4px 16px rgba(124, 58, 237, 0.4)'
                            }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
                                    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>
                                    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/>
                                    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>
                                </svg>
                                <span>Launch AI Exam Generator</span>
                            </button>
                        </div>
                    </div>
                )}

                {activeSection === 'messages' && (
                    <div style={{ height: 'calc(100vh - 64px)', display: 'flex', animation: 'fadeIn 0.3s ease-out' }}>
                        {/* Conversations Sidebar */}
                        <div style={{ width: '320px', background: 'white', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                            {/* Search Header */}
                            <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0' }}>
                                <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e1a48', marginBottom: '16px' }}>Messages</h2>
                                <div style={{ position: 'relative' }}>
                                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                    <input 
                                        type="text" 
                                        className="search-input" 
                                        placeholder="Search conversations..."
                                        style={{ paddingLeft: '36px', height: '40px', fontSize: '13px', background: '#f8fafc' }}
                                    />
                                </div>
                            </div>
                            
                            {/* Conversation List */}
                            <div style={{ flex: 1, overflowY: 'auto' }}>
                                {[
                                    { name: 'Admin Office', message: 'New enrollment data available...', time: '2m', unread: 2, online: true },
                                    { name: 'Genesis Diaz', message: 'Can you review my grades?', time: '1h', unread: 0, online: false },
                                    { name: 'Program Head Office', message: 'Meeting scheduled for tomorrow', time: '3h', unread: 1, online: true },
                                    { name: 'IT Department', message: 'System maintenance tonight', time: '1d', unread: 0, online: false },
                                ].map((chat, idx) => (
                                    <div key={idx} style={{ 
                                        padding: '16px 20px', 
                                        borderBottom: '1px solid #f1f5f9',
                                        cursor: 'pointer',
                                        background: idx === 0 ? '#f8fafc' : 'white',
                                        transition: 'background 0.2s'
                                    }}>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <div style={{ position: 'relative' }}>
                                                <div style={{ 
                                                    width: '44px', 
                                                    height: '44px', 
                                                    background: 'linear-gradient(135deg, #7c3aed, #4a0d8f)', 
                                                    borderRadius: '50%', 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    justifyContent: 'center',
                                                    color: 'white',
                                                    fontWeight: '700',
                                                    fontSize: '14px'
                                                }}>
                                                    {chat.name.charAt(0)}
                                                </div>
                                                {chat.online && (
                                                    <div style={{ 
                                                        position: 'absolute', 
                                                        bottom: '2px', 
                                                        right: '2px', 
                                                        width: '12px', 
                                                        height: '12px', 
                                                        background: '#10b981', 
                                                        borderRadius: '50%', 
                                                        border: '2px solid white' 
                                                    }} />
                                                )}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                                    <span style={{ fontWeight: '700', color: '#1e1a48', fontSize: '14px' }}>{chat.name}</span>
                                                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>{chat.time}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <p style={{ fontSize: '13px', color: '#64748b', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{chat.message}</p>
                                                    {chat.unread > 0 && (
                                                        <span style={{ 
                                                            background: '#7c3aed', 
                                                            color: 'white', 
                                                            fontSize: '11px', 
                                                            fontWeight: '700', 
                                                            padding: '2px 8px', 
                                                            borderRadius: '10px',
                                                            marginLeft: '8px'
                                                        }}>{chat.unread}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Chat Area */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fafafa' }}>
                            {/* Chat Header */}
                            <div style={{ padding: '16px 24px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ 
                                        width: '40px', 
                                        height: '40px', 
                                        background: 'linear-gradient(135deg, #7c3aed, #4a0d8f)', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: '700'
                                    }}>A</div>
                                    <div>
                                        <div style={{ fontWeight: '700', color: '#1e1a48' }}>Admin Office</div>
                                        <div style={{ fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%' }}></span>
                                            Online
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button style={{ padding: '8px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', borderRadius: '8px' }}>
                                        <Search size={20} />
                                    </button>
                                    <button style={{ padding: '8px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', borderRadius: '8px' }}>
                                        <Menu size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* Messages */}
                            <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {/* Received Message */}
                                <div style={{ display: 'flex', gap: '12px', alignSelf: 'flex-start', maxWidth: '70%' }}>
                                    <div style={{ 
                                        width: '32px', 
                                        height: '32px', 
                                        background: 'linear-gradient(135deg, #7c3aed, #4a0d8f)', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: '700',
                                        fontSize: '12px'
                                    }}>A</div>
                                    <div>
                                        <div style={{ 
                                            background: 'white', 
                                            padding: '12px 16px', 
                                            borderRadius: '16px 16px 16px 4px',
                                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                        }}>
                                            <p style={{ margin: 0, color: '#1e1a48', fontSize: '14px', lineHeight: '1.5' }}>Hello! The new enrollment data for this semester is now available. Please review and let me know if you need any assistance.</p>
                                        </div>
                                        <span style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', display: 'block' }}>10:30 AM</span>
                                    </div>
                                </div>

                                {/* Sent Message */}
                                <div style={{ display: 'flex', gap: '12px', alignSelf: 'flex-end', maxWidth: '70%', flexDirection: 'row-reverse' }}>
                                    <div style={{ 
                                        width: '32px', 
                                        height: '32px', 
                                        background: 'linear-gradient(135deg, #a78bfa, #7c3aed)', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: '700',
                                        fontSize: '12px'
                                    }}>{user.name?.charAt(0) || 'J'}</div>
                                    <div>
                                        <div style={{ 
                                            background: '#7c3aed', 
                                            padding: '12px 16px', 
                                            borderRadius: '16px 16px 4px 16px',
                                            color: 'white'
                                        }}>
                                            <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.5' }}>Thank you! I'll review the data and get back to you if I have any questions.</p>
                                        </div>
                                        <span style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', display: 'block', textAlign: 'right' }}>10:32 AM</span>
                                    </div>
                                </div>

                                {/* Received Message */}
                                <div style={{ display: 'flex', gap: '12px', alignSelf: 'flex-start', maxWidth: '70%' }}>
                                    <div style={{ 
                                        width: '32px', 
                                        height: '32px', 
                                        background: 'linear-gradient(135deg, #7c3aed, #4a0d8f)', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: '700',
                                        fontSize: '12px'
                                    }}>A</div>
                                    <div>
                                        <div style={{ 
                                            background: 'white', 
                                            padding: '12px 16px', 
                                            borderRadius: '16px 16px 16px 4px',
                                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                        }}>
                                            <p style={{ margin: 0, color: '#1e1a48', fontSize: '14px', lineHeight: '1.5' }}>Perfect! Also, don't forget about the faculty meeting tomorrow at 2 PM.</p>
                                        </div>
                                        <span style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px', display: 'block' }}>10:33 AM</span>
                                    </div>
                                </div>
                            </div>

                            {/* Input Area */}
                            <div style={{ padding: '20px 24px', background: 'white', borderTop: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <button style={{ padding: '10px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', borderRadius: '8px' }}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                                        </svg>
                                    </button>
                                    <input 
                                        type="text" 
                                        className="search-input" 
                                        placeholder="Type a message..."
                                        style={{ flex: 1, height: '44px', fontSize: '14px', background: '#f8fafc', border: 'none' }}
                                    />
                                    <button className="btn btn-primary" style={{ height: '44px', padding: '0 20px' }}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="22" y1="2" x2="11" y2="13"/>
                                            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                                        </svg>
                                        <span>Send</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main> 
        </div> 
    ); 
}; 

export default ProgramHeadPage;
