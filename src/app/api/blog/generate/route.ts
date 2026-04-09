import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { LLMClient, Config } from 'coze-coding-dev-sdk';

// LLM generation topics
const BLOG_TOPICS = [
  '如何用幽默化解争吵',
  '恋爱中的浪漫套路大全',
  '情侣间的有效沟通技巧',
  '节日送礼指南：直男必看',
  '异地恋生存指南',
  '如何给女朋友惊喜',
  '恋爱中的仪式感有多重要',
  '冷战过后的破冰艺术',
];

function getRandomTopic(): string {
  return BLOG_TOPICS[Math.floor(Math.random() * BLOG_TOPICS.length)];
}

async function generateArticleWithLLM(topic: string): Promise<{
  title: string;
  summary: string;
  content: string;
}> {
  try {
    // Construct the prompt
    const prompt = `请写一篇关于"${topic}"的恋爱攻略博客文章。

要求：
1. 标题要吸引人，有吸引力
2. 摘要要在 50 字以内，概括文章核心观点
3. 正文内容要生动有趣，用轻松幽默的语气，可以适当使用emoji
4. 内容要有实用价值，给出具体的建议和技巧
5. 字数在 400-600 字左右
6. 结尾要有温馨的总结

请以 JSON 格式返回，包含以下字段：
{
  "title": "文章标题",
  "summary": "文章摘要",
  "content": "文章正文内容"
}`;

    // Call LLM API
    const config = new Config({ timeout: 30000 });
    const llmClient = new LLMClient(config);

    const messages = [
      {
        role: 'system' as const,
        content: '你是一个专业的恋爱攻略博主，擅长用轻松幽默的语气写文章，内容实用有趣。',
      },
      {
        role: 'user' as const,
        content: prompt,
      },
    ];

    const response = await llmClient.invoke(messages, {
      model: 'doubao-seed-1-8-251228',
      temperature: 0.9,
      caching: 'disabled',
    });

    const generatedText = response.content;

    // Parse the JSON response
    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse LLM response as JSON');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      title: parsed.title || topic,
      summary: parsed.summary || '',
      content: parsed.content || '',
    };
  } catch (error) {
    console.error('Failed to generate article with LLM:', error);
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get topic from request body, or generate random topic
    let topic: string;

    try {
      const body = await request.json();
      topic = body.topic;
    } catch {
      topic = getRandomTopic();
    }

    if (!topic) {
      topic = getRandomTopic();
    }

    // Generate article using LLM
    const article = await generateArticleWithLLM(topic);

    // Insert into database
    const supabase = getSupabaseClient();
    const { data: post, error } = await supabase
      .from('blog_posts')
      .insert({
        title: article.title,
        summary: article.summary,
        content: article.content,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error || !post) {
      console.error('Failed to save generated article:', error);
      return NextResponse.json({ error: 'Failed to save article' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      post,
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Failed to generate article', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
