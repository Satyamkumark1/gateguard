import { useState, useCallback } from 'react';

const INITIAL_POSTS = [
  { id: 1, author: 'Fan_892', role: 'Fan', content: 'Gate C is moving super fast now!', gate: 'C', likes: 12, timestamp: Date.now() - 1000 * 60 * 5 },
  { id: 2, author: 'Steward_Mike', role: 'Steward', content: 'Please have your tickets ready at Gate A to keep the line moving.', gate: 'A', likes: 45, timestamp: Date.now() - 1000 * 60 * 15 },
];

export function useCommunityFeed() {
  const [posts, setPosts] = useState(INITIAL_POSTS);

  const addPost = useCallback((content, author, role, gate) => {
    const newPost = {
      id: Date.now(),
      author,
      role,
      content,
      gate,
      likes: 0,
      timestamp: Date.now()
    };
    setPosts(prev => [newPost, ...prev]);
    return newPost;
  }, []);

  const likePost = useCallback((id) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p));
  }, []);

  return { posts, addPost, likePost, setPosts };
}
