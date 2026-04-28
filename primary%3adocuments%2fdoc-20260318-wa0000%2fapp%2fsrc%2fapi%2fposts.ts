import api from './axios';
import type { Post, Comment } from '@/types';

interface PostsResponse {
  posts: Post[];
  total: number;
  page: number;
  pages: number;
}



export const postsApi = {
  getPosts: async (page = 1, limit = 10): Promise<PostsResponse> => {
    const response = await api.get(`/posts?page=${page}&limit=${limit}`);
    return response.data;
  },

  getPost: async (id: string): Promise<Post> => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },

  createPost: async (data: FormData): Promise<Post> => {
    const response = await api.post('/posts', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  createPostFromUrl: async (caption: string, mediaUrls: string[], tags?: string): Promise<Post> => {
    const response = await api.post('/posts/url-import', { caption, mediaUrls, tags });
    return response.data;
  },

  createPostFromPaste: async (caption: string, base64Image: string, tags?: string): Promise<Post> => {
    const response = await api.post('/posts/paste-upload', { caption, base64Image, tags });
    return response.data;
  },

  updatePost: async (id: string, data: { caption?: string; tags?: string }): Promise<Post> => {
    const response = await api.put(`/posts/${id}`, data);
    return response.data;
  },

  deletePost: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}`);
  },

  likePost: async (id: string): Promise<{ likes: string[]; likesCount: number }> => {
    const response = await api.post(`/posts/${id}/like`);
    return response.data;
  },

  commentOnPost: async (id: string, text: string): Promise<Comment[]> => {
    const response = await api.post(`/posts/${id}/comment`, { text });
    return response.data;
  },

  deleteComment: async (postId: string, commentId: string): Promise<void> => {
    await api.delete(`/posts/${postId}/comment/${commentId}`);
  },

  savePost: async (id: string): Promise<{ savedPosts: string[] }> => {
    const response = await api.post(`/posts/${id}/save`);
    return response.data;
  },

  getSavedPosts: async (userId: string): Promise<Post[]> => {
    const response = await api.get(`/posts/saved/${userId}`);
    return response.data;
  },

  getUserPosts: async (userId: string, page = 1, limit = 10): Promise<Post[]> => {
    const response = await api.get(`/posts/user/${userId}?page=${page}&limit=${limit}`);
    return response.data;
  },
};
