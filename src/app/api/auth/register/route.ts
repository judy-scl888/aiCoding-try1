import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

interface RegisterRequest {
  username: string;
  password: string;
}

interface RegisterResponse {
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
    const body: RegisterRequest = await request.json();
    const { username, password } = body;

    // 验证输入
    if (!username || !password) {
      return NextResponse.json<RegisterResponse>(
        { success: false, error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    if (username.length < 3) {
      return NextResponse.json<RegisterResponse>(
        { success: false, error: '用户名至少需要3个字符' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json<RegisterResponse>(
        { success: false, error: '密码至少需要6个字符' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    // 检查用户名是否已存在
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .single();

    if (existingUser) {
      return NextResponse.json<RegisterResponse>(
        { success: false, error: '用户名已存在' },
        { status: 400 }
      );
    }

    // 哈希密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        username,
        password: hashedPassword,
        created_at: new Date().toISOString(),
      })
      .select('id, username, created_at')
      .single();

    if (error || !newUser) {
      console.error('Failed to create user:', error);
      return NextResponse.json<RegisterResponse>(
        { success: false, error: '注册失败，请稍后重试' },
        { status: 500 }
      );
    }

    // 生成 JWT token
    const token = jwt.sign(
      { userId: newUser.id, username: newUser.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 设置 cookie
    const response = NextResponse.json<RegisterResponse>({
      success: true,
      user: newUser,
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
    console.error('Register error:', error);
    return NextResponse.json<RegisterResponse>(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
