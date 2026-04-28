import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { postsApi } from '@/api';
import type { Post } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  MoreHorizontal,
  Send,
  Trash2,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

interface PostCardProps {
  post: Post;
  onUpdate?: () => void;
}

const PostCard = ({ post, onUpdate }: PostCardProps) => {
  const { user } = useAuthStore();
  const [isLiked, setIsLiked] = useState(post.likes.includes(user?._id || ''));
  const [likesCount, setLikesCount] = useState(post.likes.length);
  const [isSaved, setIsSaved] = useState(user?.savedPosts?.includes(post._id) || false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState(post.comments);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isOwner = post.user._id === user?._id;
  const isAdmin = user?.role === 'admin';

  const handleLike = async () => {
    try {
      const result = await postsApi.likePost(post._id);
      setIsLiked(result.likes.includes(user?._id || ''));
      setLikesCount(result.likesCount);
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const handleSave = async () => {
    try {
      const result = await postsApi.savePost(post._id);
      setIsSaved(result.savedPosts.includes(post._id));
      toast.success(isSaved ? 'Removed from saved' : 'Added to saved');
    } catch (error) {
      toast.error('Failed to save post');
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      const newComments = await postsApi.commentOnPost(post._id, commentText);
      setComments(newComments);
      setCommentText('');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await postsApi.deleteComment(post._id, commentId);
      setComments(comments.filter(c => c._id !== commentId));
      toast.success('Comment deleted');
    } catch (error) {
      toast.error('Failed to delete comment');
    }
  };

  const handleDeletePost = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await postsApi.deletePost(post._id);
      toast.success('Post deleted');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Download started');
    } catch (error) {
      toast.error('Failed to download');
    }
  };

  const currentMedia = post.media[currentMediaIndex];

  return (
    <>
      <Card className="mb-6 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        {/* Header */}
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={post.user.profilePicture} alt={post.user.name} />
                <AvatarFallback className="bg-purple-100 text-purple-700">
                  {post.user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm">{post.user.name}</p>
                <p className="text-xs text-gray-500">
                  {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>

            {(isOwner || isAdmin) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleDeletePost} className="text-red-600">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Post
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>

        {/* Media */}
        {post.media.length > 0 && (
          <div className="relative bg-gray-100">
            <div
              className="aspect-square flex items-center justify-center cursor-pointer"
              onClick={() => setShowLightbox(true)}
            >
              {currentMedia.type === 'image' ? (
                <img
                  src={currentMedia.url}
                  alt="Post media"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="relative w-full h-full">
                  <video
                    src={currentMedia.url}
                    className="w-full h-full object-contain"
                    controls
                  />
                </div>
              )}
            </div>

            {/* Media Navigation */}
            {post.media.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentMediaIndex((prev) => (prev === 0 ? post.media.length - 1 : prev - 1));
                  }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentMediaIndex((prev) => (prev === post.media.length - 1 ? 0 : prev + 1));
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-1">
                  {post.media.map((_, idx) => (
                    <div
                      key={idx}
                      className={`w-2 h-2 rounded-full ${
                        idx === currentMediaIndex ? 'bg-white' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Actions */}
        <CardContent className="pt-4 pb-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLike}
                className={isLiked ? 'text-red-500 hover:text-red-600' : ''}
              >
                <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setShowComments(!showComments)}>
                <MessageCircle className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSave}
              className={isSaved ? 'text-yellow-500 hover:text-yellow-600' : ''}
            >
              <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
            </Button>
          </div>

          {/* Likes count */}
          {likesCount > 0 && (
            <p className="text-sm font-semibold mb-2">{likesCount} likes</p>
          )}

          {/* Caption */}
          {post.caption && (
            <div className="mb-2">
              <span className="font-semibold text-sm">{post.user.name}</span>{' '}
              <span className="text-sm text-gray-700">{post.caption}</span>
            </div>
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {post.tags.map((tag, idx) => (
                <span key={idx} className="text-xs text-blue-500">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Comments preview */}
          {comments.length > 0 && !showComments && (
            <button
              onClick={() => setShowComments(true)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              View all {comments.length} comments
            </button>
          )}
        </CardContent>

        {/* Comments Section */}
        {showComments && (
          <CardFooter className="flex-col items-start pt-0">
            <div className="w-full space-y-3 max-h-60 overflow-y-auto">
              {comments.map((comment) => (
                <div key={comment._id} className="flex items-start justify-between">
                  <div className="flex items-start space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={comment.user.profilePicture} />
                      <AvatarFallback className="text-xs bg-purple-100 text-purple-700">
                        {comment.user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <span className="font-semibold text-sm">{comment.user.name}</span>{' '}
                      <span className="text-sm text-gray-700">{comment.text}</span>
                      <p className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  {(comment.user._id === user?._id || isAdmin) && (
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Comment */}
            <form onSubmit={handleComment} className="w-full flex items-center space-x-2 mt-3">
              <Input
                placeholder="Add a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!commentText.trim() || isSubmitting}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardFooter>
        )}
      </Card>

      {/* Lightbox */}
      <Dialog open={showLightbox} onOpenChange={setShowLightbox}>
        <DialogContent className="max-w-5xl w-full h-[90vh] p-0 bg-black/95 border-0">
          <DialogHeader className="absolute top-0 left-0 right-0 z-50 p-4">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-white">{post.user.name}'s Post</DialogTitle>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDownload(currentMedia.url, `media-${Date.now()}`)}
                  className="text-white hover:bg-white/20"
                >
                  <Download className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="flex items-center justify-center h-full">
            {currentMedia.type === 'image' ? (
              <img
                src={currentMedia.url}
                alt="Full view"
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <video
                src={currentMedia.url}
                className="max-w-full max-h-full"
                controls
                autoPlay
              />
            )}

            {post.media.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentMediaIndex((prev) => (prev === 0 ? post.media.length - 1 : prev - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() => setCurrentMediaIndex((prev) => (prev === post.media.length - 1 ? 0 : prev + 1))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Media indicators */}
          {post.media.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
              {post.media.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentMediaIndex(idx)}
                  className={`w-2 h-2 rounded-full ${
                    idx === currentMediaIndex ? 'bg-white' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PostCard;
