'use client';

import { useEffect, useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Trophy, TrendingUp, Gamepad2, Calendar } from 'lucide-react';

interface GameRecord {
  id: number;
  user_id: number;
  scenario: string;
  final_score: number;
  result: 'win' | 'lose';
  played_at: string;
}

interface Stats {
  totalGames: number;
  wins: number;
  winRate: number;
  avgScore: number;
}

export function ProfilePage() {
  const { navigateBack, user } = useGame();
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalGames: 0,
    wins: 0,
    winRate: 0,
    avgScore: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchGameRecords();
  }, []);

  const fetchGameRecords = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/game/records');
      const data = await response.json();

      if (response.ok && data.success) {
        setRecords(data.records || []);
        setStats(data.stats || {
          totalGames: 0,
          wins: 0,
          winRate: 0,
          avgScore: 0,
        });
      } else {
        setError(data.error || '获取游戏记录失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
      console.error('Fetch game records error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 顶部导航 */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10 mb-6">
          <div className="px-4 py-4">
            <Button
              variant="ghost"
              onClick={navigateBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              返回
            </Button>
          </div>
        </div>

        {/* 用户信息卡片 */}
        <Card className="mb-6 shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                {user?.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <CardTitle className="text-2xl">{user?.username}</CardTitle>
                <CardDescription>个人游戏记录</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* 统计数据 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold text-purple-600">{stats.totalGames}</p>
                  <p className="text-sm text-gray-500">总局数</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="text-2xl font-bold text-amber-600">{stats.wins}</p>
                  <p className="text-sm text-gray-500">胜利</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold text-green-600">{stats.winRate}%</p>
                  <p className="text-sm text-gray-500">胜率</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold text-blue-600">{stats.avgScore}</p>
                  <p className="text-sm text-gray-500">平均分</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 游戏记录列表 */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl">历史记录</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-gray-500">加载中...</div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-500 mb-2">{error}</p>
                <Button variant="outline" size="sm" onClick={fetchGameRecords}>
                  重试
                </Button>
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Gamepad2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>还没有游戏记录</p>
                <p className="text-sm mt-2">开始游戏后，记录会自动保存</p>
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{record.scenario}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            record.result === 'win'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {record.result === 'win' ? '通关' : '失败'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          好感度: {record.final_score}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(record.played_at)}
                        </span>
                      </div>
                    </div>
                    {record.result === 'win' && (
                      <Trophy className="w-8 h-8 text-amber-500 fill-current" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
