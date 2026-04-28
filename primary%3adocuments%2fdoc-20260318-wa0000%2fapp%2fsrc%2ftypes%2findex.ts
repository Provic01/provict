export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
  status: 'pending' | 'approved' | 'rejected';
  profilePicture?: string;
  bio?: string;
  savedPosts?: string[];
  createdAt?: string;
}

export interface Media {
  url: string;
  type: 'image' | 'video';
  publicId: string;
}

export interface Comment {
  _id: string;
  user: User;
  text: string;
  createdAt: string;
}

export interface Post {
  _id: string;
  user: User;
  caption: string;
  media: Media[];
  likes: string[];
  comments: Comment[];
  tags: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface DashboardStats {
  totalUsers: number;
  pendingUsers: number;
  approvedUsers: number;
  totalPosts: number;
  totalComments: number;
}
