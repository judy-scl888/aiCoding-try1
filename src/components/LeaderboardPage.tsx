'use client';

import { useEffect, useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Medal, Award, Home, Lock } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  maxScore: number;
  playedAt: string;
  scenario: string;
}

export function LeaderboardPage() {
  const { user, navigateBack } = useGame();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard');
      const data = await response.json();
      if (data.success) {
        setLeaderboard(data.leaderboard);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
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

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" />;
      default:
        return <span className="text-sm font-medium text-gray-500">#{rank}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-6 h-6" />
              排行榜
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={navigateBack}
              className="text-white hover:bg-white/20"
            >
              <Home className="w-4 h-4 mr-1" />
              返回首页
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-12 text-gray-500">加载中...</div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-12">
              <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无排行榜数据</p>
              {!user && (
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-400">
                  <Lock className="w-4 h-4" />
                  <span>登录后你的成绩将参与排名</span>
                </div>
              )}
            </div>
          ) : (
            <>
              {!user && (
                <div className="mb-4 flex items-center justify-center gap-2 text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                  <Lock className="w-4 h-4" />
                  <span>登录后你的成绩将参与排名</span>
                </div>
              )}

              <div className="space-y-2">
                {leaderboard.map((entry) => {
                  const isCurrentUser = user && entry.userId === user.id;
                  return (
                    <div
                      key={entry.userId}
                      className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                        isCurrentUser
                          ? 'bg-gradient-to-r from-purple-50 to-pink-50 border-purple-300 shadow-md'
                          : 'bg-white border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 flex justify-center">
                          {getRankIcon(entry.rank)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-800">
                              {entry.username}
                            </span>
                            {isCurrentUser && (
                              <span className="text-xs bg-purple-500 text-white px-2 py-0.5 rounded-full">
                                你
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500">
                            {entry.scenario} · {formatDate(entry.playedAt)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-lg font-bold text-purple-600">
                            {entry.maxScore}
                          </div>
                          <div className="text-xs text-gray-500">最高分</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 text-center text-sm text-gray-500">
                排行榜基于每位用户的最高好感度分数
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
