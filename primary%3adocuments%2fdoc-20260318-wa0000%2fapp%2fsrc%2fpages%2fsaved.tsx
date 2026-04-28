import { useEffect, useState } from 'react';
import { postsApi } from '@/api';
import { useAuthStore } from '@/stores/authStore';
import PostCard from '@/components/PostCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Bookmark, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import type { Post } from '@/types';

const Saved = () => {
  const { user } = useAuthStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSavedPosts = async () => {
    if (!user?._id) return;
    
    try {
      setIsLoading(true);
      const savedPosts = await postsApi.getSavedPosts(user._id);
      setPosts(savedPosts);
    } catch (error) {
      toast.error('Failed to load saved posts');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedPosts();
  }, [user?._id]);

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
          <p className="text-gray-500">Loading saved posts...</p>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <Card className="shadow-lg">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bookmark className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No saved posts</h2>
            <p className="text-gray-500 mb-6">
              Posts you save will appear here for quick access
            </p>
            <Link to="/">
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Browse Feed
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">Saved Posts</h1>
        <span className="text-sm text-gray-500">{posts.length} posts</span>
      </div>

      {/* Posts */}
      <div className="space-y-6">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} onUpdate={fetchSavedPosts} />
        ))}
      </div>
    </div>
  );
};

export default Saved;
