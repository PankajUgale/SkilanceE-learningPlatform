import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Map, Clock, TrendingUp, CheckCircle, ArrowRight, Search, Filter } from 'lucide-react';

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

export default function RoadmapsPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [filteredRoadmaps, setFilteredRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Web Development', 'Backend Development', 'Data Science', 'Design', 'Mobile Development'];


  useEffect(() => {
    fetchRoadmaps();
  }, [selectedCategory]);

  const fetchRoadmaps = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') params.append('category', selectedCategory);

      const response = await fetch(`http://localhost:3001/api/roadmaps?${params}`);
      const data = await response.json();
      setRoadmaps(data);
      setFilteredRoadmaps(data);
    } catch (error) {
      console.error('Error fetching roadmaps:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const filtered = roadmaps.filter(roadmap =>
      roadmap.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      roadmap.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredRoadmaps(filtered);
  }, [searchTerm, roadmaps]);

  const calculateProgress = (steps: Roadmap['steps']) => {
    const completedSteps = steps.filter(step => step.completed).length;
    return Math.round((completedSteps / steps.length) * 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Learning Roadmaps</h1>
            <p className="text-xl text-purple-100 max-w-2xl mx-auto">
              Follow structured learning paths designed by experts to master new skills step by step
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search roadmaps..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Roadmaps Grid */}
        {filteredRoadmaps.length === 0 ? (
          <div className="text-center py-16">
            <Map className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No roadmaps found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredRoadmaps.map((roadmap) => {
              const progress = calculateProgress(roadmap.steps);
              return (
                <div key={roadmap.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group">
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Map className="w-6 h-6 text-purple-600" />
                      </div>
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                        {roadmap.difficulty}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
                      {roadmap.title}
                    </h3>

                    <p className="text-gray-600 mb-4 line-clamp-2">{roadmap.description}</p>

                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-6">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{roadmap.estimatedTime}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="w-4 h-4" />
                        <span>{roadmap.category}</span>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="mb-6">
                      <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Steps Preview */}
                    <div className="mb-6">
                      <h4 className="font-medium text-gray-900 mb-3">Learning Path</h4>
                      <div className="space-y-2">
                        {roadmap.steps.slice(0, 3).map((step, index) => (
                          <div key={step.id} className="flex items-center space-x-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                              step.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                            }`}>
                              {step.completed ? (
                                <CheckCircle className="w-4 h-4" />
                              ) : (
                                <span className="text-xs font-medium">{index + 1}</span>
                              )}
                            </div>
                            <span className={`text-sm ${step.completed ? 'text-gray-900' : 'text-gray-600'}`}>
                              {step.title}
                            </span>
                          </div>
                        ))}
                        {roadmap.steps.length > 3 && (
                          <div className="text-sm text-gray-500 ml-9">
                            +{roadmap.steps.length - 3} more steps
                          </div>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/roadmaps/${roadmap.id}`}
                      className="block w-full bg-purple-600 hover:bg-purple-700 text-white text-center py-3 rounded-lg font-semibold transition-colors duration-300 flex items-center justify-center space-x-2 group"
                    >
                      <span>View Roadmap</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>


                </div>
              );
            })}
          </div>
        )}

        {/* Static Backend Developer Roadmap Card */}
<div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group">
  <div className="p-8">
    <div className="flex items-start justify-between mb-6">
      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
        <Map className="w-6 h-6 text-purple-600" />
      </div>
      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
        Intermediate
      </span>
    </div>

    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
      Backend Developer
    </h3>

    <p className="text-gray-600 mb-4 line-clamp-2">
      Learn backend frameworks, REST APIs, databases, and deployment practices to become a pro backend developer.
    </p>

    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-6">
      <div className="flex items-center space-x-1">
        <Clock className="w-4 h-4" />
        <span>4 months</span>
      </div>
      <div className="flex items-center space-x-1">
        <TrendingUp className="w-4 h-4" />
        <span>Backend Development</span>
      </div>
    </div>

    {/* Progress */}
    <div className="mb-6">
      <div className="flex justify-between text-sm text-gray-600 mb-2">
        <span>Progress</span>
        <span>0%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-purple-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `0%` }}
        ></div>
      </div>
    </div>

    {/* Steps Preview */}
    <div className="mb-6">
      <h4 className="font-medium text-gray-900 mb-3">Learning Path</h4>
      <div className="space-y-2">
        {[
          'Learn core Java or Node.js',
          'Understand REST APIs',
          'Master SQL/NoSQL databases'
        ].map((step, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="w-6 h-6 rounded-full flex items-center justify-center bg-gray-100 text-gray-400">
              <span className="text-xs font-medium">{index + 1}</span>
            </div>
            <span className="text-sm text-gray-600">{step}</span>
          </div>
        ))}
        <div className="text-sm text-gray-500 ml-9">+2 more steps</div>
      </div>
    </div>

    <Link
      to="/roadmaps/backend-developer"
      className="block w-full bg-purple-600 hover:bg-purple-700 text-white text-center py-3 rounded-lg font-semibold transition-colors duration-300 flex items-center justify-center space-x-2 group"
    >
      <span>View Roadmap</span>
      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
    </Link>
  </div>
</div>

{/* Static AI Developer Roadmap Card */}
<div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group">
  <div className="p-8">
    <div className="flex items-start justify-between mb-6">
      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
        <Map className="w-6 h-6 text-purple-600" />
      </div>
      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
        Advanced
      </span>
    </div>

    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
      AI Developer
    </h3>

    <p className="text-gray-600 mb-4 line-clamp-2">
      Dive deep into machine learning, neural networks, natural language processing, and build intelligent applications.
    </p>

    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-6">
      <div className="flex items-center space-x-1">
        <Clock className="w-4 h-4" />
        <span>6 months</span>
      </div>
      <div className="flex items-center space-x-1">
        <TrendingUp className="w-4 h-4" />
        <span>Artificial Intelligence</span>
      </div>
    </div>

    {/* Progress */}
    <div className="mb-6">
      <div className="flex justify-between text-sm text-gray-600 mb-2">
        <span>Progress</span>
        <span>0%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-purple-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `0%` }}
        ></div>
      </div>
    </div>

    {/* Steps Preview */}
    <div className="mb-6">
      <h4 className="font-medium text-gray-900 mb-3">Learning Path</h4>
      <div className="space-y-2">
        {[
          'Learn Python for AI',
          'Master Machine Learning',
          'Build Deep Learning Models'
        ].map((step, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="w-6 h-6 rounded-full flex items-center justify-center bg-gray-100 text-gray-400">
              <span className="text-xs font-medium">{index + 1}</span>
            </div>
            <span className="text-sm text-gray-600">{step}</span>
          </div>
        ))}
        <div className="text-sm text-gray-500 ml-9">+2 more steps</div>
      </div>
    </div>

    <Link
      to="/roadmaps/ai-developer"
      className="block w-full bg-purple-600 hover:bg-purple-700 text-white text-center py-3 rounded-lg font-semibold transition-colors duration-300 flex items-center justify-center space-x-2 group"
    >
      <span>View Roadmap</span>
      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
    </Link>
  </div>
</div>

         

        {/* Featured Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Popular Career Paths</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Full Stack Developer',
                description: 'Master both frontend and backend development',
                icon: '💻',
                color: 'blue'
              },
             { title: 'Backend Developer',
               description: 'Learn APIs, databases, authentication, and more',
               icon: '🛠️',
               color: 'blue'
              },
              
              {
                title: 'UI/UX Designer',
                description: 'Create beautiful and user-friendly interfaces',
                icon: '🎨',
                color: 'blue'
              }
            ].map((path, index) => (
              <div key={index} className={`bg-gradient-to-br from-${path.color}-500 to-${path.color}-600 text-white p-6 rounded-lg`}>
                <div className="text-3xl mb-4">{path.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{path.title}</h3>
                <p className="text-sm opacity-90 mb-4">{path.description}</p>
                <button className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                  Explore Path
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}