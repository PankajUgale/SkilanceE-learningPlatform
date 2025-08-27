import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { BookOpen, Clock, Award, TrendingUp, Play, Calendar, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Course {
  id: number;
  title: string;
  instructor: string;
  image: string;
  progress?: number;
}

export default function DashboardPage() {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && token) {
      fetchProfile();
    }
  }, [user, token]);

  const fetchProfile = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const calculateCourseProgress = (courseId: number) => {
    if (!profile || !profile.enrolledCoursesData) return 0;
    
    const course = profile.enrolledCoursesData.find((c: any) => c.id === courseId);
    if (!course) return 0;
    
    const completedLessons = course.lessons.filter((lesson: any) => 
      profile.completedLessons.includes(lesson.id)
    ).length;
    
    return Math.round((completedLessons / course.lessons.length) * 100);
  };

  const stats = [
    {
      icon: BookOpen,
      label: 'Enrolled Courses',
      value: profile?.enrolledCourses?.length || 0,
      color: 'blue'
    },
    {
      icon: Clock,
      label: 'Hours Learned',
      value: Math.round((profile?.completedLessons?.length || 0) * 0.5),
      color: 'green'
    },
    {
      icon: Award,
      label: 'Certificates',
      value: profile?.enrolledCoursesData?.filter((c: any) => calculateCourseProgress(c.id) === 100).length || 0,
      color: 'purple'
    },
    {
      icon: TrendingUp,
      label: 'Skill Level',
      value: user.role === 'instructor' ? 'Expert' : 'Intermediate',
      color: 'orange'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}!</h1>
              <p className="text-blue-100">
                {user.role === 'instructor' 
                  ? 'Manage your courses and track student progress' 
                  : 'Continue your learning journey today'
                }
              </p>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-gray-600 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Continue Learning */}
            {user.role === 'student' && profile?.enrolledCoursesData && profile.enrolledCoursesData.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Continue Learning</h2>
                <div className="space-y-4">
                  {profile.enrolledCoursesData.map((course: any) => {
                    const progress = calculateCourseProgress(course.id);
                    return (
                      <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center space-x-4">
                          <img
                            src={course.image}
                            alt={course.title}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">{course.title}</h3>
                            <p className="text-sm text-gray-600 mb-2">by {course.instructor}</p>
                            <div className="flex items-center justify-between">
                              <div className="flex-1 mr-4">
                                <div className="flex justify-between text-sm text-gray-600 mb-1">
                                  <span>Progress</span>
                                  <span>{progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-blue-600 h-2 rounded-full transition-all"
                                    style={{ width: `${progress}%` }}
                                  ></div>
                                </div>
                              </div>
                              <Link
                                to={`/courses/${course.id}/learn`}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
                              >
                                <Play className="w-4 h-4" />
                                <span>Continue</span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
              <div className="space-y-4">
                {profile?.completedLessons && profile.completedLessons.length > 0 ? (
                  profile.completedLessons.slice(-5).reverse().map((lessonId: string, index: number) => (
                    <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Award className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">Completed lesson</p>
                        <p className="text-sm text-gray-600">Lesson ID: {lessonId}</p>
                      </div>
                      <div className="text-sm text-gray-500">
                        <Calendar className="w-4 h-4 inline mr-1" />
                        Today
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No recent activity</p>
                    <p className="text-sm text-gray-500">Start learning to see your progress here</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {user.role === 'student' ? (
                  <>
                    <Link
                      to="/courses"
                      className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-2 rounded-lg font-medium transition-colors"
                    >
                      Browse Courses
                    </Link>
                    <Link
                      to="/courses"
                      className="block w-full border border-gray-300 hover:bg-gray-50 text-gray-700 text-center py-2 rounded-lg font-medium transition-colors"
                    >
                      View Certificates
                    </Link>
                  </>
                ) : (
                  <>
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors">
                      Create Course
                    </button>
                    <button className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg font-medium transition-colors">
                      View Analytics
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Profile Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Name</label>
                  <p className="text-gray-900">{user.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Email</label>
                  <p className="text-gray-900">{user.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Role</label>
                  <p className="text-gray-900 capitalize">{user.role}</p>
                </div>
                <button className="w-full mt-4 border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg font-medium transition-colors">
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Learning Streak */}
            <div className="bg-gradient-to-r from-orange-400 to-pink-500 rounded-lg text-white p-6">
              <h3 className="text-lg font-semibold mb-2">Learning Streak</h3>
              <div className="text-3xl font-bold mb-2">5 days 🔥</div>
              <p className="text-orange-100 text-sm">
                Keep it up! You're doing great.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}