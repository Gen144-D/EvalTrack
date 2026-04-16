import React, { useEffect } from 'react';
import { useAPI } from '../hooks/useAPI';
import { studentsAPI } from '../services/api';
import '../styles/StudentList.css';

export default function StudentList() {
  const { data: students, loading, error, execute } = useAPI(studentsAPI.getAll);

  useEffect(() => {
    execute();
  }, [execute]);

  if (loading) return <div className="loading">Loading students...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!students) return <div>No students found</div>;

  return (
    <div className="student-list-container">
      <h2>Students</h2>
      <table className="student-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>User ID</th>
            <th>Program</th>
            <th>Year Level</th>
            <th>Status</th>
            <th>GPA</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student._id}>
              <td>{student._id}</td>
              <td>{student.user_id}</td>
              <td>{student.program_code}</td>
              <td>{student.year_level}</td>
              <td>{student.enrollment_status}</td>
              <td>{student.gpa.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
