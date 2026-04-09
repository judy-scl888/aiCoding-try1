import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface GameRecord {
  user_id: number;
  final_score: number;
  played_at: string;
  scenario: string;
  users: {
    username: string;
  }[];
}

interface LeaderboardEntry {
  userId: number;
  username: string;
  maxScore: number;
  playedAt: string;
  scenario: string;
}

export async function GET() {
  try {
    const supabase = getSupabaseClient();

    // 获取所有游戏记录，按分数降序排序
    const { data: records, error } = await supabase
      .from('game_records')
      .select(`
        user_id,
        final_score,
        played_at,
        scenario,
        users (
          username
        )
      `)
      .order('final_score', { ascending: false });

    if (error) {
      console.error('Failed to fetch leaderboard:', error);
      return NextResponse.json(
        { success: false, error: '获取排行榜失败' },
        { status: 500 }
      );
    }

    // 处理数据：对于每个用户，只保留最高分记录
    const userMaxScoreMap = new Map<number, LeaderboardEntry>();

    records?.forEach((record: GameRecord) => {
      const userId = record.user_id;
      const currentMax = userMaxScoreMap.get(userId);
      
      // 如果该用户还没有记录，或者当前记录分数更高，则更新
      if (!currentMax || record.final_score > currentMax.maxScore) {
        userMaxScoreMap.set(userId, {
          userId: record.user_id,
          username: record.users?.[0]?.username || '未知用户',
          maxScore: record.final_score,
          playedAt: record.played_at,
          scenario: record.scenario,
        });
      } else if (record.final_score === currentMax.maxScore) {
        // 如果分数相同，保留时间更早的
        if (new Date(record.played_at) < new Date(currentMax.playedAt)) {
          userMaxScoreMap.set(userId, {
            userId: record.user_id,
            username: record.users?.[0]?.username || '未知用户',
            maxScore: record.final_score,
            playedAt: record.played_at,
            scenario: record.scenario,
          });
        }
      }
    });

    // 转换为数组并按分数降序排序
    const leaderboard = Array.from(userMaxScoreMap.values())
      .sort((a: LeaderboardEntry, b: LeaderboardEntry) => 
        b.maxScore - a.maxScore || new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime()
      )
      .slice(0, 20)
      .map((item: LeaderboardEntry, index: number) => ({
        rank: index + 1,
        userId: item.userId,
        username: item.username,
        maxScore: item.maxScore,
        playedAt: item.playedAt,
        scenario: item.scenario,
      }));

    return NextResponse.json({
      success: true,
      leaderboard,
    });
  } catch (error) {
    console.error('Fetch leaderboard error:', error);
    return NextResponse.json(
      { success: false, error: '获取排行榜失败' },
      { status: 500 }
    );
  }
}
