import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, MapPin, Search, Users } from 'lucide-react';
import { loadPosts, postYear, postImage, showFallbackImage } from '../data/blog';

const NSSBlog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedPostId = searchParams.get('post');

  useEffect(() => {
    loadPosts()
      .then((data) => setPosts(data))
      .catch((error) => {
        console.error('Failed to load blog posts:', error);
        setPosts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  // /blog?post=<id> opens that post directly (used in the social media posts).
  useEffect(() => {
    if (!linkedPostId || posts.length === 0) return;
    const match = posts.find((p) => p.id === linkedPostId);
    if (match) setSelectedPost(match);
  }, [linkedPostId, posts]);

  const openPost = (post) => {
    setSelectedPost(post);
    if (post.id) setSearchParams({ post: post.id }, { replace: true });
  };

  const closePost = () => {
    setSelectedPost(null);
    if (linkedPostId) setSearchParams({}, { replace: true });
  };

  const years = useMemo(
    () => [...new Set(posts.map(postYear).filter(Boolean))].sort((a, b) => b - a),
    [posts]
  );

  const filteredPosts = posts.filter(post => {
    const matchesSearch = (post.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (post.content || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesYear = selectedYear === 'all' || postYear(post) === selectedYear;
    return matchesSearch && matchesYear;
  });

  return (
    <div className="team-page pb-5">
      <div className="container">
        {/* Header Section */}
        <header className="text-center mb-5">
          <h1 className="display-4 mb-3">NSS Blog</h1>
          <p className="lead text-muted">Discover our journey of service and impact</p>
        </header>

        {/* Search and Filter */}
        <div className="row mb-4">
          <div className="col-md-8 mb-3 mb-md-0">
            <div className="position-relative">
              <Search className="position-absolute top-50 translate-middle-y" style={{ left: '15px' }} />
              <input
                type="text"
                placeholder="Search blog posts..."
                className="form-control form-control-lg ps-5"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-lg"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              <option value="all">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Blog Grid */}
        <div className="row">
          {loading ? (
            <div className="col-12 text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading blog posts...</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="col-12 text-center py-5">
              <div className="text-muted">
                <Calendar size={48} className="mb-3 opacity-50" />
                <h4>No blog posts found</h4>
                <p>Blog posts will appear here when available.</p>
              </div>
            </div>
          ) : (
            filteredPosts.map((post, index) => (
            <div key={post.id || `post-${index}`} className="col-md-6 col-lg-4 mb-4">
              <div className="card team-card h-100 shadow hover-lift">
                <div className="position-relative">
                  <img
                    src={postImage(post.image)}
                    alt={post.imageAlt || post.title}
                    className="card-img-top team-image"
                    style={{ height: '300px', objectFit: 'cover' }}
                    loading={index < 3 ? 'eager' : 'lazy'}
                    decoding="async"
                    onError={showFallbackImage}
                  />
                  <div className="card-img-overlay gradient-overlay d-flex flex-column justify-content-between">
                    <div className="d-flex justify-content-end">
                      <span className="badge bg-light text-primary">
                        {post.stats?.type || 'Event'}
                      </span>
                    </div>
                    <div className="text-white p-3 card-text-panel">
                      <h5 className="card-title mb-1 fw-bold">{post.title}</h5>
                      <p className="card-text small mb-2 d-flex align-items-center">
                        <Calendar size={14} className="me-1" />
                        {post.date}
                      </p>
                      <p className="card-text small line-clamp-2">{post.summary}</p>
                      <button
                        className="btn btn-light btn-sm mt-2"
                        onClick={() => openPost(post)}
                      >
                        Read Full Story
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
          )}
        </div>

        {/* Modal */}
        {selectedPost && (
          <>
            <div className="modal-backdrop fade show" onClick={closePost}></div>
            <div className="modal fade show" 
                 style={{ display: 'block' }}
                 tabIndex="-1"
                 role="dialog"
                 aria-labelledby="blogModalTitle"
                 aria-hidden="false"
                 onClick={closePost}>
              <div className="modal-dialog modal-lg" onClick={e => e.stopPropagation()}>
                <div className="modal-content">
                  <div className="modal-header border-0 pb-0">
                    <h5 id="blogModalTitle" className="modal-title fw-bold">{selectedPost?.title}</h5>
                    <button type="button" className="btn-close" aria-label="Close" onClick={closePost}></button>
                  </div>
                  <div className="modal-body p-4">
                    <img
                      src={postImage(selectedPost?.image)}
                      alt={selectedPost?.imageAlt || selectedPost?.title}
                      className="img-fluid rounded mb-4 d-block mx-auto"
                      style={{ maxHeight: '60vh', objectFit: 'contain' }}
                      onError={showFallbackImage}
                    />
                    
                    <div className="d-flex flex-wrap gap-3 mb-4">
                      <div className="d-flex align-items-center text-muted">
                        <Calendar size={16} className="me-2" />
                        {selectedPost?.date}
                      </div>
                      {selectedPost?.stats?.location && (
                        <div className="d-flex align-items-center text-muted">
                          <MapPin size={16} className="me-2" />
                          {selectedPost.stats.location}
                        </div>
                      )}
                      {selectedPost?.stats?.participants > 0 && (
                        <div className="d-flex align-items-center text-muted">
                          <Users size={16} className="me-2" />
                          {selectedPost?.stats.participants} Participants
                        </div>
                      )}
                    </div>

                    <div className="prose">
                      {(selectedPost?.content || '').split(/\n\s*\n/).filter(p => p.trim()).map((paragraph, idx) => (
                        <p key={idx} className="mb-4">{paragraph.trim()}</p>
                      ))}
                    </div>

                    {selectedPost?.source && (
                      <a href={selectedPost.source} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
                        See the original post
                      </a>
                    )}

                    {selectedPost?.team && selectedPost.team.length > 0 && (
                      <div className="mt-4">
                        <h4>Team Members</h4>
                        <ul className="list-unstyled">
                          {selectedPost.team.map((member, idx) => (
                            <li key={idx} className="mb-2">{member}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
        
        {/* CSS Styles */}
        <style>
          {`
            .team-page {
              padding-top: 170px; /* clears the 140px fixed navbar */
            }

            .team-card {
              transition: transform 0.3s ease, box-shadow 0.3s ease;
              overflow: hidden;
              border: none;
            }
            
            .hover-lift:hover {
              transform: translateY(-5px);
              box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
            }
            
            .gradient-overlay {
              /* Stronger lower half so titles stay readable over posters with text. */
              background: linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.9) 100%);
              opacity: 0.97;
              transition: opacity 0.3s ease;
            }
            
            .team-card:hover .gradient-overlay {
              opacity: 1;
            }
            
            .team-image {
              transition: transform 0.3s ease;
            }
            
            .team-card:hover .team-image {
              transform: scale(1.05);
            }

            /* Dark panel behind the text so it stays readable over posters. */
            .card-text-panel {
              background: linear-gradient(to top, rgba(0,0,0,0.88), rgba(0,0,0,0.5));
              border-radius: 10px;
            }

            .card-text-panel .card-title {
              text-shadow: 0 1px 3px rgba(0,0,0,0.6);
            }

            .line-clamp-2 {
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }

            .modal-backdrop {
              background-color: rgba(0,0,0,0.5);
            }

            .modal-content {
              border-radius: 15px;
              border: none;
              box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
            }

            .modal-header {
              padding: 1.5rem 1.5rem 0 1.5rem;
            }

            .modal-body {
              padding: 1.5rem !important;
              max-height: 70vh;
              overflow-y: auto;
            }

            .modal-body::-webkit-scrollbar {
              width: 6px;
            }

            .modal-body::-webkit-scrollbar-track {
              background: #f1f1f1;
              border-radius: 3px;
            }

            .modal-body::-webkit-scrollbar-thumb {
              background: #c1c1c1;
              border-radius: 3px;
            }

            .modal-body::-webkit-scrollbar-thumb:hover {
              background: #a8a8a8;
            }

            .modal.show {
              display: block;
            }
          `}
        </style>
      </div>
    </div>
  );
};

export default NSSBlog;
