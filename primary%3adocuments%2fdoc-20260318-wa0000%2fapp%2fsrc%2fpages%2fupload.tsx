import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsApi } from '@/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Upload, Link, Clipboard, X, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const UploadPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pasteInputRef = useRef<HTMLDivElement>(null);
  
  const [caption, setCaption] = useState('');
  const [tags, setTags] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isPasting, setIsPasting] = useState(false);

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      // Validate file types
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'];
      const invalidFiles = selectedFiles.filter(f => !validTypes.includes(f.type));
      
      if (invalidFiles.length > 0) {
        toast.error('Some files have invalid format. Only images and videos are allowed.');
        return;
      }

      // Validate file size (100MB max)
      const oversizedFiles = selectedFiles.filter(f => f.size > 100 * 1024 * 1024);
      if (oversizedFiles.length > 0) {
        toast.error('Some files are too large. Maximum size is 100MB.');
        return;
      }

      setFiles(prev => [...prev, ...selectedFiles]);
      
      // Create previews
      selectedFiles.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviews(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // Handle paste
  const handlePaste = useCallback(async (e: ClipboardEvent) => {
    if (!isPasting) return;
    
    const items = e.clipboardData?.items;
    if (!items) return;

    const imageItems = Array.from(items).filter(item => item.type.startsWith('image/'));
    
    if (imageItems.length === 0) {
      toast.error('No image found in clipboard');
      return;
    }

    imageItems.forEach(item => {
      const blob = item.getAsFile();
      if (blob) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviews(prev => [...prev, reader.result as string]);
          // Convert base64 to file
          const file = new File([blob], `pasted-image-${Date.now()}.png`, { type: blob.type });
          setFiles(prev => [...prev, file]);
        };
        reader.readAsDataURL(blob);
      }
    });

    toast.success('Image pasted successfully');
  }, [isPasting]);

  // Add paste event listener
  const enablePasteMode = () => {
    setIsPasting(true);
    toast.info('Click anywhere on the page and press Ctrl+V to paste an image');
    
    const handlePasteEvent = (e: ClipboardEvent) => {
      handlePaste(e);
    };

    document.addEventListener('paste', handlePasteEvent);
    
    return () => {
      document.removeEventListener('paste', handlePasteEvent);
    };
  };

  // Handle URL import
  const handleUrlImport = async () => {
    if (!urlInput.trim()) {
      toast.error('Please enter a URL');
      return;
    }

    const urls = urlInput.split('\n').map(u => u.trim()).filter(u => u);
    
    setIsUploading(true);
    try {
      await postsApi.createPostFromUrl(caption, urls, tags);
      toast.success('Post created successfully from URL!');
      navigate('/');
    } catch (error) {
      toast.error('Failed to import from URL');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle paste upload (base64)
  const handlePasteUpload = async () => {
    if (previews.length === 0) {
      toast.error('Please paste an image first');
      return;
    }

    setIsUploading(true);
    try {
      // Upload the first pasted image
      const base64Image = previews[0];
      await postsApi.createPostFromPaste(caption, base64Image, tags);
      toast.success('Post created successfully!');
      navigate('/');
    } catch (error) {
      toast.error('Failed to create post');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle file upload
  const handleFileUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select at least one file');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('caption', caption);
      formData.append('tags', tags);
      files.forEach(file => {
        formData.append('media', file);
      });

      await postsApi.createPost(formData);
      toast.success('Post created successfully!');
      navigate('/');
    } catch (error) {
      toast.error('Failed to upload files');
    } finally {
      setIsUploading(false);
    }
  };

  // Remove file
  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Clear all
  const clearAll = () => {
    setFiles([]);
    setPreviews([]);
    setCaption('');
    setTags('');
    setUrlInput('');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Share a Memory</CardTitle>
          <CardDescription>
            Upload photos or videos to share with your family
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Caption */}
          <div className="space-y-2">
            <Label htmlFor="caption">Caption</Label>
            <Textarea
              id="caption"
              placeholder="Write something about this memory..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="min-h-[100px]"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma separated)</Label>
            <Input
              id="tags"
              placeholder="vacation, birthday, family"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          {/* Upload Tabs */}
          <Tabs defaultValue="file" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="file">
                <Upload className="w-4 h-4 mr-2" />
                File
              </TabsTrigger>
              <TabsTrigger value="paste">
                <Clipboard className="w-4 h-4 mr-2" />
                Paste
              </TabsTrigger>
              <TabsTrigger value="url">
                <Link className="w-4 h-4 mr-2" />
                URL
              </TabsTrigger>
            </TabsList>

            {/* File Upload */}
            <TabsContent value="file" className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-colors"
              >
                <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 mb-2">Click to select files</p>
                <p className="text-sm text-gray-400">
                  Supports: JPG, PNG, GIF, WebP, MP4, MOV
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {files.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Selected files ({files.length}):</p>
                  <div className="grid grid-cols-4 gap-2">
                    {previews.map((preview, idx) => (
                      <div key={idx} className="relative aspect-square">
                        <img
                          src={preview}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <button
                          onClick={() => removeFile(idx)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button
                onClick={handleFileUpload}
                disabled={files.length === 0 || isUploading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Files
                  </>
                )}
              </Button>
            </TabsContent>

            {/* Paste Upload */}
            <TabsContent value="paste" className="space-y-4">
              <div
                ref={pasteInputRef}
                onClick={enablePasteMode}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isPasting
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-300 hover:border-purple-500 hover:bg-purple-50'
                }`}
              >
                <Clipboard className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 mb-2">
                  {isPasting ? 'Press Ctrl+V to paste' : 'Click here then paste an image'}
                </p>
                <p className="text-sm text-gray-400">
                  Copy an image and paste it here
                </p>
              </div>

              {previews.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Pasted images ({previews.length}):</p>
                  <div className="grid grid-cols-4 gap-2">
                    {previews.map((preview, idx) => (
                      <div key={idx} className="relative aspect-square">
                        <img
                          src={preview}
                          alt={`Pasted ${idx + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <button
                          onClick={() => removeFile(idx)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button
                onClick={handlePasteUpload}
                disabled={previews.length === 0 || isUploading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Clipboard className="mr-2 h-4 w-4" />
                    Upload Pasted Image
                  </>
                )}
              </Button>
            </TabsContent>

            {/* URL Import */}
            <TabsContent value="url" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="url">Image/Video URLs (one per line)</Label>
                <Textarea
                  id="url"
                  placeholder="https://example.com/image.jpg"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="min-h-[120px]"
                />
                <p className="text-sm text-gray-500 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  Enter direct links to images or videos
                </p>
              </div>

              <Button
                onClick={handleUrlImport}
                disabled={!urlInput.trim() || isUploading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Link className="mr-2 h-4 w-4" />
                    Import from URL
                  </>
                )}
              </Button>
            </TabsContent>
          </Tabs>

          {/* Clear Button */}
          {(files.length > 0 || previews.length > 0 || caption || urlInput) && (
            <Button
              variant="outline"
              onClick={clearAll}
              className="w-full"
              disabled={isUploading}
            >
              <X className="mr-2 h-4 w-4" />
              Clear All
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UploadPage;
