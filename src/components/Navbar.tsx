import React from 'react';
import { Link } from 'react-router-dom';

const Navbar: React.FC = () => (
  <nav className="bg-white shadow px-4 py-3 flex items-center justify-between">
    <div className="flex items-center space-x-4">
      <Link to="/" className="text-xl font-bold text-blue-700">Skillance</Link>
      <Link to="/courses" className="text-gray-700 hover:text-blue-700">Courses</Link>
      <Link to="/roadmaps" className="text-gray-700 hover:text-blue-700">Roadmaps</Link>
      <Link to="/ai-tools" className="text-gray-700 hover:text-blue-700">AI Tools</Link>
      <Link to="/study-materials" className="text-gray-700 hover:text-blue-700">Study Materials</Link>
    </div>
    <div className="flex items-center space-x-4">
      <Link to="/login" className="text-gray-700 hover:text-blue-700">Login</Link>
      <Link to="/register" className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800">Sign Up</Link>
    </div>
  </nav>
);

export default Navbar;