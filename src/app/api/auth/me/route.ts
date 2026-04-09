import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

interface UserResponse {
  success: boolean;
  user?: {
    id: number;
    username: string;
  };
  error?: string;
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json<UserResponse>({
        success: false,
        error: '未登录',
      });
    }

    // 验证 token
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: number;
      username: string;
    };

    return NextResponse.json<UserResponse>({
      success: true,
      user: {
        id: decoded.userId,
        username: decoded.username,
      },
    });
  } catch {
    return NextResponse.json<UserResponse>({
      success: false,
      error: '登录已过期',
    });
  }
}
