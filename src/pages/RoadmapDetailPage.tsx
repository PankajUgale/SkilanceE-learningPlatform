import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Map, Clock, TrendingUp, CheckCircle, Play, BookOpen, ArrowRight, Star } from 'lucide-react';

interface Roadmap {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedTime: string;
  steps: Array<{
    id: number;
    title: string;
    completed: boolean;
    courses: number[];
  }>;
}

export default function RoadmapDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoadmap();
  }, [id]);

  const fetchRoadmap = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/roadmaps/${id}`);
      const data = await response.json();
      setRoadmap(data);
    } catch (error) {
      console.error('Error fetching roadmap:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Roadmap Not Found</h2>
          <p className="text-gray-600">The roadmap you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const progress = Math.round((roadmap.steps.filter(step => step.completed).length / roadmap.steps.length) * 100);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-900 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="text-purple-200 font-medium">{roadmap.category}</div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">{roadmap.title}</h1>
              <p className="text-xl text-purple-100 leading-relaxed">{roadmap.description}</p>
              
              <div className="flex items-center space-x-6 text-purple-200">
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span>{roadmap.estimatedTime}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>{roadmap.difficulty}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-5 h-5" />
                  <span>{roadmap.steps.length} steps</span>
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-purple-200">
                  <span>Your Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-purple-800 bg-opacity-50 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-green-400 to-blue-400 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              <button className="bg-white text-purple-900 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-50 transition-colors flex items-center space-x-2">
                <Play className="w-5 h-5" />
                <span>Start Learning</span>
              </button>
            </div>

            <div className="hidden lg:block">
              <div className="relative">
                <div className="w-full h-80 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <Map className="w-24 h-24 text-white opacity-50" />
                </div>
                <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-lg shadow-xl">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Structured Learning</p>
                      <p className="text-sm text-gray-600">Step-by-step guidance</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Learning Path */}
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Learning Path</h2>
              <div className="space-y-6">
                {roadmap.steps.map((step, index) => (
                  <div key={step.id} className="relative">
                    {/* Connector Line */}
                    {index < roadmap.steps.length - 1 && (
                      <div className="absolute left-6 top-12 w-0.5 h-16 bg-gray-200"></div>
                    )}
                    
                    <div className={`flex items-start space-x-4 p-4 rounded-lg border-2 transition-all ${
                      step.completed 
                        ? 'border-green-200 bg-green-50' 
                        : 'border-gray-200 hover:border-blue-200 hover:bg-blue-50'
                    }`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                        step.completed 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {step.completed ? (
                          <CheckCircle className="w-6 h-6" />
                        ) : (
                          <span className="font-semibold">{index + 1}</span>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <h3 className={`text-lg font-semibold mb-2 ${
                          step.completed ? 'text-green-900' : 'text-gray-900'
                        }`}>
                          {step.title}
                        </h3>
                        
                        {step.courses.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm text-gray-600">Recommended courses:</p>
                            <div className="flex flex-wrap gap-2">
                              {step.courses.map((courseId) => (
                                <Link
                                  key={courseId}
                                  to={`/courses/${courseId}`}
                                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium hover:bg-blue-200 transition-colors"
                                >
                                  Course {courseId}
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {!step.completed && (
                          <button className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2">
                            <Play className="w-4 h-4" />
                            <span>Start Step</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* What You'll Learn */}
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">What You'll Learn</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  'Master fundamental concepts and advanced techniques',
                  'Build real-world projects and portfolio pieces',
                  'Learn industry best practices and standards',
                  'Develop problem-solving and critical thinking skills',
                  'Understand modern tools and technologies',
                  'Prepare for job interviews and assessments'
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Roadmap Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Steps:</span>
                  <span className="font-medium">{roadmap.steps.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Completed:</span>
                  <span className="font-medium">{roadmap.steps.filter(s => s.completed).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estimated Time:</span>
                  <span className="font-medium">{roadmap.estimatedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Difficulty:</span>
                  <span className="font-medium">{roadmap.difficulty}</span>
                </div>
              </div>
            </div>

            {/* Related Roadmaps */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Paths</h3>
              <div className="space-y-3">
                {[
                  { title: 'Backend Developer', category: 'Web Development' },
                  { title: 'DevOps Engineer', category: 'Infrastructure' },
                  { title: 'Mobile Developer', category: 'Mobile Development' }
                ].map((path, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                    <h4 className="font-medium text-gray-900">{path.title}</h4>
                    <p className="text-sm text-gray-600">{path.category}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Community */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-white p-6">
              <h3 className="text-lg font-semibold mb-2">Join the Community</h3>
              <p className="text-blue-100 text-sm mb-4">
                Connect with other learners following this roadmap
              </p>
              <button className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-colors w-full">
                Join Discussion
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}