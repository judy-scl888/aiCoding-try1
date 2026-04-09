'use client';

import { useEffect, useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ArrowLeft, Clock, BookOpen, Loader2 } from 'lucide-react';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  created_at: string;
}

export function BlogDetail() {
  const { navigateBack, currentBlogId } = useGame();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (currentBlogId !== undefined && currentBlogId !== null) {
      fetchPost(parseInt(currentBlogId, 10));
    }
  }, [currentBlogId]);

  const fetchPost = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/blog/posts/${id}`);
      const data = await response.json();

      if (response.ok) {
        setPost(data.post);
      } else {
        setError(data.error || 'Failed to fetch post');
      }
    } catch (err) {
      setError('Network error');
      console.error('Failed to fetch post:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-pink-500 mb-4" />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-700 mb-4">
            {error || '文章未找到'}
          </h2>
          <Button onClick={navigateBack}>返回</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100">
      {/* 顶部导航 */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={navigateBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回列表
          </Button>
        </div>
      </div>

      {/* 文章内容 */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="shadow-2xl">
          <CardHeader>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent mb-4">
              {post.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                约 5 分钟
              </span>
              <span>{formatDate(post.created_at)}</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-lg max-w-none">
              <div className="whitespace-pre-wrap text-gray-700 leading-loose">
                {post.content}
              </div>
            </div>

            {/* 返回按钮 */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <Button
                onClick={navigateBack}
                className="w-full h-12 text-base"
                variant="outline"
              >
                <BookOpen className="w-5 h-5 mr-2" />
                阅读更多文章
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
