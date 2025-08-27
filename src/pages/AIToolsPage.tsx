import React, { useState } from 'react';
import { Bot, Send, MessageCircle, Sparkles, Brain, Zap, Copy, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  provider?: 'chatgpt' | 'gemini';
  timestamp: Date;
}

export default function AIToolsPage() {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<'chatgpt' | 'gemini'>('chatgpt');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/ai/chat', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: inputMessage,
          provider: selectedProvider
        })
      });

      const data = await response.json();

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        sender: 'ai',
        provider: selectedProvider,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const aiProviders = [
    {
      id: 'chatgpt',
      name: 'ChatGPT',
      description: 'Advanced conversational AI for detailed explanations and code help',
      icon: '🤖',
      color: 'green'
    },
    {
      id: 'gemini',
      name: 'Gemini',
      description: 'Google\'s AI for creative problem solving and analysis',
      icon: '✨',
      color: 'blue'
    }
  ];

  const quickPrompts = [
    'Explain React hooks with examples',
    'Help me debug this JavaScript code',
    'Create a study plan for data science',
    'What are the best practices for API design?',
    'Explain machine learning concepts',
    'Help me prepare for a coding interview'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">AI Learning Assistant</h1>
            <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
              Get instant help with coding, concepts, and learning guidance from advanced AI models
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'chat', label: 'AI Chat', icon: MessageCircle },
                { id: 'tools', label: 'AI Tools', icon: Zap },
                { id: 'history', label: 'Chat History', icon: Brain }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Chat Interface */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-sm h-[600px] flex flex-col">
                {/* Provider Selection */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium text-gray-700">AI Provider:</span>
                    <div className="flex space-x-2">
                      {aiProviders.map((provider) => (
                        <button
                          key={provider.id}
                          onClick={() => setSelectedProvider(provider.id as 'chatgpt' | 'gemini')}
                          className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium text-sm transition-colors ${
                            selectedProvider === provider.id
                              ? `bg-${provider.color}-100 text-${provider.color}-700 border-${provider.color}-200`
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          <span>{provider.icon}</span>
                          <span>{provider.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-12">
                      <Bot className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Start a conversation</h3>
                      <p className="text-gray-600">Ask me anything about programming, concepts, or learning!</p>
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.sender === 'user'
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          {message.sender === 'ai' && (
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-xs font-medium">
                                {message.provider === 'chatgpt' ? '🤖 ChatGPT' : '✨ Gemini'}
                              </span>
                            </div>
                          )}
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          {message.sender === 'ai' && (
                            <div className="flex items-center space-x-2 mt-2">
                              <button
                                onClick={() => copyToClipboard(message.content)}
                                className="text-gray-500 hover:text-gray-700"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              <button className="text-gray-500 hover:text-gray-700">
                                <ThumbsUp className="w-3 h-3" />
                              </button>
                              <button className="text-gray-500 hover:text-gray-700">
                                <ThumbsDown className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 text-gray-900 max-w-xs lg:max-w-md px-4 py-2 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                          <span className="text-sm">AI is thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-200">
                  <div className="flex space-x-2">
                    <textarea
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me anything..."
                      className="flex-1 resize-none border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      rows={1}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim() || loading}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Prompts */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Prompts</h3>
                <div className="space-y-2">
                  {quickPrompts.map((prompt, index) => (
                    <button
                      key={index}
                      onClick={() => setInputMessage(prompt)}
                      className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Providers Info */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Providers</h3>
                <div className="space-y-4">
                  {aiProviders.map((provider) => (
                    <div key={provider.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-lg">{provider.icon}</span>
                        <span className="font-medium text-gray-900">{provider.name}</span>
                      </div>
                      <p className="text-sm text-gray-600">{provider.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tools Tab */}
        {activeTab === 'tools' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Code Reviewer',
                description: 'Get AI feedback on your code quality and suggestions for improvement',
                icon: '🔍',
                color: 'blue'
              },
              {
                title: 'Study Planner',
                description: 'Create personalized study plans based on your goals and timeline',
                icon: '📅',
                color: 'green'
              },
              {
                title: 'Concept Explainer',
                description: 'Break down complex topics into easy-to-understand explanations',
                icon: '💡',
                color: 'yellow'
              },
              {
                title: 'Interview Prep',
                description: 'Practice coding interviews with AI-generated questions',
                icon: '🎯',
                color: 'purple'
              },
              {
                title: 'Project Ideas',
                description: 'Get creative project suggestions based on your skill level',
                icon: '🚀',
                color: 'red'
              },
              {
                title: 'Learning Path',
                description: 'Discover optimal learning sequences for your chosen technology',
                icon: '🗺️',
                color: 'indigo'
              }
            ].map((tool, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="text-3xl mb-4">{tool.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{tool.title}</h3>
                <p className="text-gray-600 mb-4">{tool.description}</p>
                <button className={`bg-${tool.color}-600 hover:bg-${tool.color}-700 text-white px-4 py-2 rounded-lg font-medium transition-colors`}>
                  Try Now
                </button>
              </div>
            ))}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Chat History</h3>
            <div className="text-center py-12">
              <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Your chat history will appear here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}