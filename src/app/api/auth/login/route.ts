import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

interface LoginRequest {
  username: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  user?: {
    id: number;
    username: string;
    created_at: string;
  };
  token?: string;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    const { username, password } = body;

    // 验证输入
    if (!username || !password) {
      return NextResponse.json<LoginResponse>(
        { success: false, error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    // 查找用户
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, password, created_at')
      .eq('username', username)
      .single();

    if (error || !user) {
      return NextResponse.json<LoginResponse>(
        { success: false, error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json<LoginResponse>(
        { success: false, error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 生成 JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 设置 cookie
    const response = NextResponse.json<LoginResponse>({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        created_at: user.created_at,
      },
      token,
    });

    // 设置 HTTP-only cookie
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 天
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json<LoginResponse>(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
