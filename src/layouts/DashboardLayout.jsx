import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import useAuthStore from '../lib/stores/auth.store';
import { getAllBlogsAPI, createBlogAPI } from '../lib/api/blog.api';
import { getAllContactMessageAPI } from '../lib/api/contact.api';
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  Eye,
  Heart,
  MessageCircle,
  BookOpen,
  Clock,
  Calendar,
  ChevronRight,
  MoreVertical,
  Download,
  Filter,
  Search,
  Bell,
  Settings,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Sparkles,
  Award,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Globe,
  Rocket,
  Crown,
  Star,
  ThumbsUp,
  Share2,
  Bookmark,
  UserPlus,
  Mail,
  Edit2,
  Trash2,
  Plus,
  FileText,
  Image as ImageIcon,
  Video,
  Link2,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Upload,
  Tag,
  EyeOff,
  EyeIcon,
  Loader2,
} from 'lucide-react';
import DashboardNavbar from '../components/Dashboard/DashboardNavbar';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { token, isAuthenticated, clearToken } = useAuthStore();

  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTimeframe, setSelectedTimeframe] = useState('week');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showNewArticleModal, setShowNewArticleModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [newArticle, setNewArticle] = useState({
    title: '',
    category: '',
    shortDescription: '',
    description: '',
    author: '',
    tags: '',
    publishedAt: new Date().toISOString().split('T')[0],
  });

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Decode token to get user info (you might want to add this to your auth store)
  const getUserFromToken = () => {
    if (!token) return null;
    try {
      // If your token is JWT, you can decode it here
      // This is a simple implementation - adjust based on your token structure
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(window.atob(base64));
      return {
        id: payload.id || payload.sub,
        name: payload.name || payload.username || 'User',
        email: payload.email,
        username: payload.username,
        avatar: payload.avatar,
      };
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  };

  const currentUser = getUserFromToken();

  // Fetch all blogs
  const {
    data: blogs = [],
    isLoading: blogsLoading,
    error: blogsError,
    refetch: refetchBlogs,
  } = useQuery({
    queryKey: ['blogs'],
    queryFn: getAllBlogsAPI,
    enabled: isAuthenticated,
  });

  // Fetch contact messages (if admin)
  const { data: contactMessages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['contact-messages'],
    queryFn: getAllContactMessageAPI,
    enabled: isAuthenticated && currentUser?.role === 'admin',
  });

  // Create blog mutation
  const createBlogMutation = useMutation({
    mutationFn: async (formData) => {
      const response = await createBlogAPI({ data: formData });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['blogs']);
      setShowNewArticleModal(false);
      resetNewArticleForm();
    },
    onError: (error) => {
      console.error('Error creating blog:', error);
      alert(error.response?.data?.message || 'Failed to create blog');
    },
  });

  // Filter blogs by current user
  const userBlogs = blogs.filter(
    (blog) =>
      blog.author?.toLowerCase() === currentUser?.name?.toLowerCase() ||
      blog.userId === currentUser?.id
  );

  // Calculate stats
  const calculateStats = () => {
    const now = new Date();
    const today = now.toDateString();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const stats = {
      totalViews: userBlogs.reduce((sum, blog) => sum + (blog.views || 0), 0),
      totalLikes: userBlogs.reduce((sum, blog) => sum + (blog.likes || 0), 0),
      totalComments: userBlogs.reduce(
        (sum, blog) => sum + (blog.comments || 0),
        0
      ),
      totalShares: userBlogs.reduce((sum, blog) => sum + (blog.shares || 0), 0),
      articles: userBlogs.length,
      drafts: userBlogs.filter((blog) => blog.status === 'draft').length,
      publishedThisMonth: userBlogs.filter((blog) => {
        const date = new Date(blog.publishedAt);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      }).length,
      viewsToday: userBlogs.reduce((sum, blog) => {
        if (new Date(blog.lastViewed)?.toDateString() === today) {
          return sum + (blog.views || 0);
        }
        return sum;
      }, 0),
      followers: 1250, // This would come from a separate API
      following: 180, // This would come from a separate API
      engagementRate: '8.2%',
      avgReadTime: '4.5m',
    };

    // Calculate changes
    const lastWeekViews = userBlogs.reduce((sum, blog) => {
      const date = new Date(blog.publishedAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      if (date > weekAgo) {
        return sum + (blog.views || 0);
      }
      return sum;
    }, 0);

    stats.viewsChange = lastWeekViews
      ? (((stats.totalViews - lastWeekViews) / lastWeekViews) * 100).toFixed(1)
      : 0;
    stats.likesChange = '8.2';
    stats.commentsChange = '15.3';
    stats.sharesChange = '5.7';
    stats.newFollowers = 23;
    stats.newArticles = userBlogs.filter((blog) => {
      const date = new Date(blog.publishedAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return date > weekAgo;
    }).length;

    // Activity data for chart
    stats.activityData = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dayViews = userBlogs.reduce((sum, blog) => {
        if (new Date(blog.publishedAt).toDateString() === date.toDateString()) {
          return sum + (blog.views || 0);
        }
        return sum;
      }, 0);
      return {
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        views: dayViews,
        likes: Math.floor(dayViews * 0.1),
      };
    });

    stats.maxViews = Math.max(...stats.activityData.map((d) => d.views), 1000);

    return stats;
  };

  const stats = calculateStats();

  // Categories from blogs
  const categories = [
    ...new Set(blogs.map((blog) => blog.category).filter(Boolean)),
  ];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleCreateBlog = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    const blogData = {
      title: newArticle.title,
      category: newArticle.category,
      shortDescription: newArticle.shortDescription,
      description: newArticle.description,
      author: newArticle.author || currentUser?.name,
      publishedAt: newArticle.publishedAt,
    };

    formData.append('data', JSON.stringify(blogData));

    if (imageFile) {
      formData.append('img', imageFile);
    }

    createBlogMutation.mutate(formData);
  };

  const resetNewArticleForm = () => {
    setNewArticle({
      title: '',
      category: '',
      shortDescription: '',
      description: '',
      author: currentUser?.name || '',
      tags: '',
      publishedAt: new Date().toISOString().split('T')[0],
    });
    setImageFile(null);
    setImagePreview(null);
  };

  const handleLogout = () => {
    clearToken();
    navigate('/login');
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
  };

  if (blogsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-200 rounded-full"></div>
            <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
          </div>
          <p className="mt-6 text-gray-600 font-medium">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (blogsError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-lg">
          <AlertCircle className="text-red-500 w-16 h-16 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Error Loading Dashboard
          </h3>
          <p className="text-gray-600 mb-6">{blogsError.message}</p>
          <button
            onClick={() => refetchBlogs()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-indigo-50 via-white to-purple-50'}`}
    >
      {/* <DashboardNavbar /> */}
      {/* New Article Modal */}
      {showNewArticleModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full my-8">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Create New Blog Post
              </h3>
              <button
                onClick={() => {
                  setShowNewArticleModal(false);
                  resetNewArticleForm();
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateBlog} className="p-6">
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Blog Title *
                  </label>
                  <input
                    type="text"
                    value={newArticle.title}
                    onChange={(e) =>
                      setNewArticle({ ...newArticle, title: e.target.value })
                    }
                    required
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Enter blog title"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category *
                  </label>
                  <select
                    value={newArticle.category}
                    onChange={(e) =>
                      setNewArticle({ ...newArticle, category: e.target.value })
                    }
                    required
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Short Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Short Description *
                  </label>
                  <textarea
                    value={newArticle.shortDescription}
                    onChange={(e) =>
                      setNewArticle({
                        ...newArticle,
                        shortDescription: e.target.value,
                      })
                    }
                    required
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Brief summary of your blog"
                  />
                </div>

                {/* Full Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Content *
                  </label>
                  <textarea
                    value={newArticle.description}
                    onChange={(e) =>
                      setNewArticle({
                        ...newArticle,
                        description: e.target.value,
                      })
                    }
                    required
                    rows="8"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Write your blog content here..."
                  />
                </div>

                {/* Author (auto-filled) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Author
                  </label>
                  <input
                    type="text"
                    value={newArticle.author || currentUser?.name || ''}
                    onChange={(e) =>
                      setNewArticle({ ...newArticle, author: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white bg-gray-50"
                    readOnly
                  />
                </div>

                {/* Publish Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={newArticle.publishedAt}
                    onChange={(e) =>
                      setNewArticle({
                        ...newArticle,
                        publishedAt: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Featured Image
                  </label>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="w-full"
                    />
                    {imagePreview && (
                      <div className="mt-4 relative">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  type="submit"
                  disabled={createBlogMutation.isLoading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {createBlogMutation.isLoading ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Upload size={18} />
                      Publish Blog
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewArticleModal(false);
                    resetNewArticleForm();
                  }}
                  className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <AlertCircle className="text-red-500 w-16 h-16 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Delete Blog Post
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Are you sure you want to delete this blog post? This action
                cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // Handle delete
                    setShowDeleteConfirm(null);
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-72 transform transition-all duration-500 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-72'
        } ${darkMode ? 'bg-gray-800/95' : 'bg-white/95'} backdrop-blur-xl border-r border-gray-200 dark:border-gray-700 shadow-2xl`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                  B
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Blogs Mela
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Creator Dashboard
                </p>
              </div>
            </div>
          </div>

          {/* User Profile */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={
                    currentUser?.avatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name || 'User')}&size=64&background=0D9488&color=fff`
                  }
                  alt={currentUser?.name}
                  className="w-16 h-16 rounded-2xl object-cover ring-4 ring-blue-500/20"
                />
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white text-xs border-2 border-white">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  {currentUser?.name || 'User'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  @{currentUser?.username || 'username'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-1 bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 text-yellow-700 dark:text-yellow-300 text-xs rounded-full font-medium">
                    Creator
                  </span>
                  <span className="px-2 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-full font-medium">
                    {userBlogs.length} Posts
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 mb-2">
                Main
              </p>
              <NavItem
                icon={<LayoutDashboard size={20} />}
                label="Overview"
                active={activeTab === 'overview'}
                onClick={() => setActiveTab('overview')}
              />
              <NavItem
                icon={<BarChart3 size={20} />}
                label="Analytics"
                active={activeTab === 'analytics'}
                onClick={() => setActiveTab('analytics')}
              />
              <NavItem
                icon={<FileText size={20} />}
                label="My Blogs"
                active={activeTab === 'blogs'}
                onClick={() => setActiveTab('blogs')}
                badge={userBlogs.length.toString()}
              />
              <NavItem
                icon={<Users size={20} />}
                label="Audience"
                active={activeTab === 'audience'}
                onClick={() => setActiveTab('audience')}
              />

              {currentUser?.role === 'admin' && (
                <>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 mb-2 mt-6">
                    Admin
                  </p>
                  <NavItem
                    icon={<MessageCircle size={20} />}
                    label="Contact Messages"
                    active={activeTab === 'messages'}
                    onClick={() => setActiveTab('messages')}
                    badge={contactMessages?.length?.toString()}
                  />
                </>
              )}
            </div>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all">
                <Settings size={20} />
                <span className="flex-1 text-left">Settings</span>
              </button>
              <button
                onClick={() => setShowNotifications(true)}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all relative"
              >
                <Bell size={20} />
                <span className="flex-1 text-left">Notifications</span>
                {stats.newFollowers > 0 && (
                  <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full">
                    {stats.newFollowers}
                  </span>
                )}
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
              >
                <LogOut size={20} />
                <span className="flex-1 text-left">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div
        className={`transition-all duration-500 ${sidebarOpen ? 'ml-72' : 'ml-0'}`}
      >
        {/* Top Bar */}
        <header
          className={`sticky top-0 z-30 ${darkMode ? 'bg-gray-800/95' : 'bg-white/95'} backdrop-blur-xl border-b border-gray-200 dark:border-gray-700 shadow-lg`}
        >
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
                >
                  {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                <div className="relative">
                  <Search
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="Search your blogs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-80 pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                {/* Time Range Selector */}
                <div className="flex items-center gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-xl">
                  <button
                    onClick={() => setSelectedTimeframe('week')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedTimeframe === 'week'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    Week
                  </button>
                  <button
                    onClick={() => setSelectedTimeframe('month')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedTimeframe === 'month'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    Month
                  </button>
                  <button
                    onClick={() => setSelectedTimeframe('year')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedTimeframe === 'year'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    Year
                  </button>
                </div>

                {/* Dark Mode Toggle */}
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
                >
                  {darkMode ? <Sun size={24} /> : <Moon size={24} />}
                </button>

                {/* Notifications Button */}
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors relative"
                >
                  <Bell size={24} />
                  {stats.newFollowers > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                  )}
                </button>

                {/* Profile Menu */}
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700">
                  <img
                    src={
                      currentUser?.avatar ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name || 'User')}&size=40&background=0D9488&color=fff`
                    }
                    alt={currentUser?.name}
                    className="w-10 h-10 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {currentUser?.name || 'User'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {currentUser?.email || 'user@example.com'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8">
          {/* Welcome Banner */}
          <div className="mb-8 relative overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 text-white relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-24 -translate-x-24"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <Sparkles className="animate-spin-slow" size={32} />
                  <h2 className="text-3xl font-bold">
                    {getGreeting()},{' '}
                    {currentUser?.name?.split(' ')[0] || 'there'}! 👋
                  </h2>
                </div>
                <p className="text-blue-100 text-lg max-w-2xl mb-6">
                  Welcome back to your dashboard. You have {userBlogs.length}{' '}
                  blog posts with {formatNumber(stats.totalViews)} total views.
                  {stats.newArticles > 0 &&
                    ` You've published ${stats.newArticles} new ${stats.newArticles === 1 ? 'article' : 'articles'} this week!`}
                </p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowNewArticleModal(true)}
                    className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:shadow-xl transition-all flex items-center gap-2"
                  >
                    <Plus size={18} />
                    Write New Blog
                  </button>
                  <button className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/30 transition-all flex items-center gap-2">
                    <Award size={18} />
                    View Stats
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4 mb-8">
            <StatCard
              icon={<Eye className="text-blue-600" size={24} />}
              label="Views"
              value={formatNumber(stats.totalViews)}
              change={`+${stats.viewsChange}%`}
              changeType="up"
              gradient="from-blue-500 to-cyan-500"
            />
            <StatCard
              icon={<Heart className="text-red-500" size={24} />}
              label="Likes"
              value={formatNumber(stats.totalLikes)}
              change={`+${stats.likesChange}%`}
              changeType="up"
              gradient="from-red-500 to-pink-500"
            />
            <StatCard
              icon={<MessageCircle className="text-green-500" size={24} />}
              label="Comments"
              value={formatNumber(stats.totalComments)}
              change={`+${stats.commentsChange}%`}
              changeType="up"
              gradient="from-green-500 to-emerald-500"
            />
            <StatCard
              icon={<Share2 className="text-purple-500" size={24} />}
              label="Shares"
              value={formatNumber(stats.totalShares)}
              change={`+${stats.sharesChange}%`}
              changeType="up"
              gradient="from-purple-500 to-pink-500"
            />
            <StatCard
              icon={<Users className="text-yellow-500" size={24} />}
              label="Followers"
              value={formatNumber(stats.followers)}
              change={`+${stats.newFollowers}`}
              changeType="up"
              gradient="from-yellow-500 to-amber-500"
            />
            <StatCard
              icon={<BookOpen className="text-indigo-500" size={24} />}
              label="Blogs"
              value={stats.articles}
              change={`+${stats.newArticles}`}
              changeType="up"
              gradient="from-indigo-500 to-purple-500"
            />
            <StatCard
              icon={<Clock className="text-orange-500" size={24} />}
              label="Read Time"
              value={stats.avgReadTime}
              change="-0.3m"
              changeType="down"
              gradient="from-orange-500 to-red-500"
            />
            <StatCard
              icon={<Target className="text-teal-500" size={24} />}
              label="Engagement"
              value={stats.engagementRate}
              change="+2.1%"
              changeType="up"
              gradient="from-teal-500 to-cyan-500"
            />
          </div>

          {/* Main Content Area based on active tab */}
          {activeTab === 'overview' && (
            <>
              {/* Charts Row */}
              <div className="grid lg:grid-cols-3 gap-8 mb-8">
                {/* Activity Chart */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Your Activity Overview
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Views and engagement over time
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => refetchBlogs()}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <RefreshCw size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="h-64 flex items-end justify-between gap-2">
                    {stats.activityData.map((item, index) => (
                      <div
                        key={index}
                        className="flex-1 flex flex-col items-center gap-2 group"
                      >
                        <div className="relative w-full">
                          <div
                            className="absolute bottom-0 w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t-lg transition-all duration-500 group-hover:from-blue-600 group-hover:to-cyan-500"
                            style={{
                              height: `${(item.views / stats.maxViews) * 100}%`,
                            }}
                          >
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {item.views} views
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {item.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Blogs */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
                    Your Top Blogs
                  </h3>
                  <div className="space-y-4">
                    {userBlogs
                      .sort((a, b) => (b.views || 0) - (a.views || 0))
                      .slice(0, 4)
                      .map((blog, index) => (
                        <div
                          key={blog._id}
                          className="flex items-center gap-3 group hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors"
                        >
                          <span className="text-lg font-bold text-gray-400 w-6">
                            {index + 1}
                          </span>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">
                              {blog.title}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {blog.views || 0} views
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              {/* Recent Blogs */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700 mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Your Recent Blogs
                  </h3>
                  <button
                    onClick={() => setActiveTab('blogs')}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                  >
                    View All
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="space-y-4">
                  {userBlogs.slice(0, 5).map((blog) => (
                    <div
                      key={blog._id}
                      className="flex items-start gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-all group"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 overflow-hidden">
                        {blog.img ? (
                          <img
                            src={blog.img}
                            alt={blog.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>📝</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">
                          {blog.title}
                        </h4>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Eye size={12} />
                            {formatNumber(blog.views || 0)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart size={12} />
                            {blog.likes || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle size={12} />
                            {blog.comments || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {blog.publishedAt
                              ? new Date(blog.publishedAt).toLocaleDateString(
                                  'en-US',
                                  { month: 'short', day: 'numeric' }
                                )
                              : 'No date'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'blogs' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  All Your Blogs
                </h3>
                <button
                  onClick={() => setShowNewArticleModal(true)}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <Plus size={18} />
                  New Blog
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Blog
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Views
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Likes
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Comments
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {userBlogs
                      .filter(
                        (blog) =>
                          blog.title
                            ?.toLowerCase()
                            .includes(searchQuery.toLowerCase()) ||
                          blog.category
                            ?.toLowerCase()
                            .includes(searchQuery.toLowerCase())
                      )
                      .map((blog) => (
                        <tr
                          key={blog._id}
                          className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg overflow-hidden">
                                {blog.img ? (
                                  <img
                                    src={blog.img}
                                    alt={blog.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-blue-600">
                                    📝
                                  </div>
                                )}
                              </div>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {blog.title}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {blog.category}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {formatNumber(blog.views || 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {blog.likes || 0}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {blog.comments || 0}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {blog.publishedAt
                              ? new Date(blog.publishedAt).toLocaleDateString()
                              : 'No date'}
                          </td>
                          <td className="px-6 py-4 text-sm text-right">
                            <button className="text-blue-600 hover:text-blue-800 mr-3">
                              Edit
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(blog._id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'messages' && currentUser?.role === 'admin' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
                Contact Messages
              </h3>

              <div className="space-y-4">
                {contactMessages.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    No messages yet
                  </p>
                ) : (
                  contactMessages.map((message) => (
                    <div
                      key={message._id}
                      className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {message.fullName}
                        </h4>
                        <span className="text-xs text-gray-500">
                          {new Date(message.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        {message.email}
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {message.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper Components
const NavItem = ({ icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      active
        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
    }`}
  >
    {icon}
    <span className="flex-1 text-left text-sm font-medium">{label}</span>
    {badge && (
      <span
        className={`px-2 py-1 text-xs rounded-full ${
          active ? 'bg-white/20 text-white' : 'bg-red-500 text-white'
        }`}
      >
        {badge}
      </span>
    )}
  </button>
);

const StatCard = ({ icon, label, value, change, changeType, gradient }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 border border-gray-100 dark:border-gray-700 hover:shadow-2xl transition-all group">
    <div className="flex items-center justify-between mb-3">
      <div className={`p-2 bg-gradient-to-r ${gradient} rounded-xl text-white`}>
        {icon}
      </div>
      <span
        className={`text-xs font-medium ${
          changeType === 'up' ? 'text-green-600' : 'text-red-600'
        }`}
      >
        {change}
      </span>
    </div>
    <p className="text-2xl font-bold text-gray-900 dark:text-white group-hover:scale-105 transition-transform">
      {value}
    </p>
    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</p>
  </div>
);

export default DashboardLayout;
