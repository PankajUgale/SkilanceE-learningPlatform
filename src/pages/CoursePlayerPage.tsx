import React, { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Play, Pause, SkipBack, SkipForward, CheckCircle, Book, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Course {
  id: number;
  title: string;
  lessons: Array<{
    id: string;
    title: string;
    duration: string;
    videoUrl: string;
  }>;
}

export default function CoursePlayerPage() {
  const { id } = useParams<{ id: string }>();
  const { user, token } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/courses/${id}`);
      const data = await response.json();
      setCourse(data);
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const markLessonComplete = async (lessonId: string) => {
    try {
      await fetch(`http://localhost:3001/api/lessons/${lessonId}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      // Update user's completed lessons locally
      if (user && !user.completedLessons.includes(lessonId)) {
        user.completedLessons.push(lessonId);
      }
    } catch (error) {
      console.error('Error marking lesson complete:', error);
    }
  };

  const goToNextLesson = () => {
    if (course && currentLessonIndex < course.lessons.length - 1) {
      const currentLesson = course.lessons[currentLessonIndex];
      markLessonComplete(currentLesson.id);
      setCurrentLessonIndex(currentLessonIndex + 1);
    }
  };

  const goToPreviousLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    }
  };

  const selectLesson = (index: number) => {
    setCurrentLessonIndex(index);
  };

  // Check if user is enrolled
  if (!user || !user.enrolledCourses.includes(parseInt(id!))) {
    return <Navigate to={`/courses/${id}`} replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!course) {
    return <Navigate to="/courses" replace />;
  }

  const currentLesson = course.lessons[currentLessonIndex];
  const progress = ((currentLessonIndex + 1) / course.lessons.length) * 100;

  return (
    <div className="h-screen bg-gray-900 flex overflow-hidden">
      {/* Video Player */}
      <div className="flex-1 flex flex-col">
        {/* Video Container */}
        <div className="flex-1 bg-black relative">
          <video
            key={currentLesson.id}
            className="w-full h-full object-contain"
            controls
            autoPlay={isPlaying}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            poster="https://images.pexels.com/photos/3182773/pexels-photo-3182773.jpeg?auto=compress&cs=tinysrgb&w=1200"
          >
            <source src="/videos/Spring.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          
          {/* Mobile Sidebar Toggle */}
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="absolute top-4 right-4 lg:hidden bg-black bg-opacity-50 text-white p-2 rounded-lg"
          >
            {showSidebar ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Video Controls */}
        <div className="bg-gray-800 text-white p-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-xl font-bold mb-2">{currentLesson.title}</h2>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={goToPreviousLesson}
                  disabled={currentLessonIndex === 0}
                  className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <SkipBack className="w-5 h-5" />
                </button>
                
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>
                
                <button
                  onClick={goToNextLesson}
                  disabled={currentLessonIndex === course.lessons.length - 1}
                  className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>
              
              <button
                onClick={() => markLessonComplete(currentLesson.id)}
                className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Mark Complete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className={`w-80 bg-white border-l border-gray-200 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
        showSidebar ? 'translate-x-0' : 'translate-x-full'
      } fixed lg:relative inset-y-0 right-0 z-30`}>
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
            <button
              onClick={() => setShowSidebar(false)}
              className="lg:hidden text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="text-sm text-gray-600">
              {currentLessonIndex + 1} of {course.lessons.length} lessons
            </div>
          </div>
        </div>

        {/* Lesson List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <h4 className="font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <Book className="w-4 h-4" />
              <span>Course Content</span>
            </h4>
            
            <div className="space-y-2">
              {course.lessons.map((lesson, index) => {
                const isActive = index === currentLessonIndex;
                const isCompleted = user?.completedLessons.includes(lesson.id);
                
                return (
                  <button
                    key={lesson.id}
                    onClick={() => selectLesson(index)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      isActive
                        ? 'bg-blue-50 border-blue-200 text-blue-900'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-sm font-medium text-gray-500">
                            Lesson {index + 1}
                          </span>
                          {isCompleted && (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          )}
                        </div>
                        <h5 className="font-medium text-sm line-clamp-2">
                          {lesson.title}
                        </h5>
                        <p className="text-xs text-gray-600 mt-1">
                          {lesson.duration}
                        </p>
                      </div>
                      {isActive && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full ml-2 mt-2 flex-shrink-0"></div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setShowSidebar(false)}
        ></div>
      )}
    </div>
  );
}