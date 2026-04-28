import api from './axios';
import type { User, Post, DashboardStats } from '@/types';

interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  pages: number;
}

interface PostsResponse {
  posts: Post[];
  total: number;
  page: number;
  pages: number;
}

interface DashboardData {
  stats: DashboardStats;
  recentUsers: User[];
  recentPosts: Post[];
}

export const adminApi = {
  getDashboard: async (): Promise<DashboardData> => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  getUsers: async (page = 1, limit = 20, status?: string): Promise<UsersResponse> => {
    let url = `/admin/users?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    const response = await api.get(url);
    return response.data;
  },

  getPendingUsers: async (): Promise<User[]> => {
    const response = await api.get('/users/pending');
    return response.data;
  },

  approveUser: async (userId: string): Promise<{ message: string; user: User }> => {
    const response = await api.put(`/users/${userId}/approve`);
    return response.data;
  },

  rejectUser: async (userId: string): Promise<{ message: string; user: User }> => {
    const response = await api.put(`/users/${userId}/reject`);
    return response.data;
  },

  deleteUser: async (userId: string): Promise<{ message: string }> => {
    const response = await api.delete(`/users/${userId}`);
    return response.data;
  },

  getAllPosts: async (page = 1, limit = 20): Promise<PostsResponse> => {
    const response = await api.get(`/admin/posts?page=${page}&limit=${limit}`);
    return response.data;
  },

  deletePost: async (postId: string): Promise<{ message: string }> => {
    const response = await api.delete(`/admin/posts/${postId}`);
    return response.data;
  },
};
