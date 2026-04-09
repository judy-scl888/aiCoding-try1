import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

interface GenerateBlogRequest {
  topic: string;
}

interface GenerateBlogResponse {
  title: string;
  summary: string;
  content: string;
}

const ARTICLE_TEMPLATES = [
  {
    topic: '吵架之后的黄金 30 分钟',
    systemPrompt: `你是一个幽默风趣的恋爱博主，擅长用轻松的语气分享恋爱技巧。
请以"吵架之后的黄金 30 分钟"为主题，写一篇 300-500 字的博客文章。

要求：
1. 风格轻松幽默，带点调侃
2. 分享吵架后如何破冰的小技巧
3. 使用一些网络流行语
4. 结尾要有梗或者金句

返回格式为 JSON：
{
  "title": "文章标题",
  "summary": "文章摘要（50字以内）",
  "content": "正文内容"
}`,
  },
  {
    topic: '为什么「你说得对」是最烂的回复',
    systemPrompt: `你是一个幽默风趣的恋爱博主，擅长用轻松的语气分享恋爱技巧。
请以"为什么「你说得对」是最烂的回复"为主题，写一篇 300-500 字的博客文章。

要求：
1. 风格轻松幽默，带点吐槽
2. 分析这个回复为什么让人火大
3. 提出更好的替代方案
4. 使用一些夸张的比喻

返回格式为 JSON：
{
  "title": "文章标题",
  "summary": "文章摘要（50字以内）",
  "content": "正文内容"
}`,
  },
  {
    topic: '道歉的正确打开方式',
    systemPrompt: `你是一个幽默风趣的恋爱博主，擅长用轻松的语气分享恋爱技巧。
请以"道歉的正确打开方式"为主题，写一篇 300-500 字的博客文章。

要求：
1. 风格轻松幽默，带点实用建议
2. 分享道歉的技巧和雷区
3. 举几个生动的例子
4. 结尾要给人温暖的感觉

返回格式为 JSON：
{
  "title": "文章标题",
  "summary": "文章摘要（50字以内）",
  "content": "正文内容"
}`,
  },
];

export async function POST(request: NextRequest) {
  try {
    const body: GenerateBlogRequest = await request.json();
    const { topic } = body;

    // 查找对应的文章模板
    const template = ARTICLE_TEMPLATES.find(t => t.topic.includes(topic));
    if (!template) {
      return NextResponse.json(
        { error: 'Topic not found' },
        { status: 404 }
      );
    }

    // 提取转发headers
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config({ timeout: 30000 });
    const client = new LLMClient(config, customHeaders);

    // 调用 LLM 生成文章
    const response = await client.invoke(
      [{ role: 'system', content: template.systemPrompt }],
      {
        model: 'doubao-seed-1-8-251228',
        temperature: 0.8,
        caching: 'disabled',
      }
    );

    // 解析 JSON 响应
    let parsed: GenerateBlogResponse;
    try {
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (error) {
      console.error('Failed to parse LLM response:', response.content);
      throw error;
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Generate blog error:', error);
    return NextResponse.json(
      { error: 'Failed to generate blog post' },
      { status: 500 }
    );
  }
}
