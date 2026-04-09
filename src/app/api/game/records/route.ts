import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

interface SaveGameRecordRequest {
  scenario: string;
  final_score: number;
  result: 'win' | 'lose';
}

interface SaveGameRecordResponse {
  success: boolean;
  record?: {
    id: number;
    user_id: number;
    scenario: string;
    final_score: number;
    result: string;
    played_at: string;
  };
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json<SaveGameRecordResponse>(
        { success: false, error: '未登录' },
        { status: 401 }
      );
    }

    // 验证 token 并获取用户 ID
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: number;
      username: string;
    };

    const body: SaveGameRecordRequest = await request.json();
    const { scenario, final_score, result } = body;

    // 验证输入
    if (!scenario || final_score === undefined || !result) {
      return NextResponse.json<SaveGameRecordResponse>(
        { success: false, error: '参数不完整' },
        { status: 400 }
      );
    }

    if (result !== 'win' && result !== 'lose') {
      return NextResponse.json<SaveGameRecordResponse>(
        { success: false, error: '游戏结果必须是 win 或 lose' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    // 保存游戏记录
    const { data: record, error } = await supabase
      .from('game_records')
      .insert({
        user_id: decoded.userId,
        scenario,
        final_score,
        result,
        played_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error || !record) {
      console.error('Failed to save game record:', error);
      return NextResponse.json<SaveGameRecordResponse>(
        { success: false, error: '保存游戏记录失败' },
        { status: 500 }
      );
    }

    return NextResponse.json<SaveGameRecordResponse>({
      success: true,
      record,
    });
  } catch (error) {
    console.error('Save game record error:', error);
    return NextResponse.json<SaveGameRecordResponse>(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: '未登录' },
        { status: 401 }
      );
    }

    // 验证 token 并获取用户 ID
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: number;
      username: string;
    };

    const supabase = getSupabaseClient();

    // 获取用户的游戏记录（按时间倒序，最多50条）
    const { data: records, error } = await supabase
      .from('game_records')
      .select('*')
      .eq('user_id', decoded.userId)
      .order('played_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Failed to fetch game records:', error);
      return NextResponse.json(
        { success: false, error: '获取游戏记录失败' },
        { status: 500 }
      );
    }

    // 统计数据
    const totalGames = records.length;
    const wins = records.filter(r => r.result === 'win').length;
    const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
    const avgScore = totalGames > 0
      ? Math.round(records.reduce((sum, r) => sum + r.final_score, 0) / totalGames)
      : 0;

    return NextResponse.json({
      success: true,
      records,
      stats: {
        totalGames,
        wins,
        winRate,
        avgScore,
      },
    });
  } catch (error) {
    console.error('Fetch game records error:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
