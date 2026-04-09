import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import type { Gender, Message, Option } from '@/types/game';

interface ChatRequest {
  gender: Gender;
  scenario: string;
  messages: Message[];
  affection: number;
  isGameOver: boolean;
  won: boolean;
}

interface ChatResponse {
  partnerMessage: string;
  options: Option[];
}

// 默认对话（降级方案）
const DEFAULT_PARTNER_MESSAGES = [
  '（生气地）你还好意思说？',
  '（冷冷地看着你）继续...',
  '（不耐烦）不想听这些，你到底懂不懂？',
];

const DEFAULT_OPTIONS: Option[] = [
  { id: '1', content: '对不起，我真的错了', score: 5 },
  { id: '2', content: '我保证以后不会了', score: 10 },
  { id: '3', content: '你生气了吗？', score: -10 },
  { id: '4', content: '这不是我的错', score: -20 },
  { id: '5', content: '我是来搞笑的，别生气啦！', score: -15 },
  { id: '6', content: '让我用我的魅力让你消消气', score: -25 },
];

// ⚠️ 关键实现要点：对话历史必须包含所有消息
function getEmotionState(affection: number): string {
  if (affection < 0) return '非常生气，冷暴力或激烈质问';
  if (affection < 30) return '还在生气，但愿意听你说';
  if (affection < 60) return '开始软化，嘴上生气但语气缓和';
  if (affection < 80) return '快被哄好了，可能撒娇或小声说"哼"';
  return '原谅了，但还要你保证不再犯';
}

function buildPrompt(
  gender: Gender,
  scenario: string,
  affection: number,
  isGameOver: boolean,
  won: boolean
): string {
  const emotion = getEmotionState(affection);
  const genderText = gender === 'female' ? '女生' : '男生';

  if (isGameOver) {
    if (won) {
      return `你是${genderText}，现在你已经原谅了对方。用甜蜜、温馨的语气回复，表达你的开心和信任。回复简短一些，大概20-50字。`;
    } else {
      return `你是${genderText}，现在你已经彻底失望了。用绝情、冷淡的语气回复，表达你的失望和放弃。回复简短一些，大概20-50字。`;
    }
  }

  return `你正在玩一个"哄哄模拟器"游戏。
当前场景：${scenario}
你是${genderText}，你的情绪状态：${emotion}
好感度：${affection}（-50到100，20是初始值）

请根据当前的情绪状态回复：
1. 回复要简短有力，30-80字
2. 在括号里描述动作和情绪，例如：（吸吸鼻子，语气软下来）（冷冷地看着你）（撇过头去）
3. 语气要符合当前的情绪状态
4. 与前面的对话连贯，不要重复

然后生成6个选项给对方选择：
- 2个加分选项（+5到+20）：真诚道歉、具体弥补方案、提起共同回忆
- 4个减分选项（-5到-30）：
  - 1-2个普通减分：敷衍、转移话题、找借口
  - 2-3个奇葩搞笑选项：离谱到好笑的回复

⚠️ 必须严格按照以下JSON格式返回，不要包含其他文字：
{
  "partnerMessage": "你的回复内容",
  "options": [
    { "id": "1", "content": "选项内容", "score": 分数 },
    ...
  ]
}`;
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { gender, scenario, messages, affection, isGameOver, won } = body;

    // 提取转发headers
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config({ timeout: 30000 });
    const client = new LLMClient(config, customHeaders);

    // ⚠️ 关键实现要点：对话历史必须包含所有消息
    const chatHistory = messages.map(msg => ({
      role: (msg.role === 'partner' ? 'assistant' : 'user') as 'user' | 'assistant',
      content: msg.content,
    }));

    // 如果是第一轮，添加系统提示
    const systemPrompt = buildPrompt(gender, scenario, affection, isGameOver, won);
    const messagesWithSystem = [
      { role: 'system' as const, content: systemPrompt },
      ...chatHistory,
    ];

    // 调用 LLM
    const response = await client.invoke(messagesWithSystem, {
      model: 'doubao-seed-1-8-251228',
      temperature: 0.9,
      caching: 'disabled',
    });

    // 解析 JSON 响应
    let parsed: ChatResponse;
    try {
      // 提取 JSON 部分（可能包含其他文字）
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

    // 验证响应格式
    if (!parsed.partnerMessage || !Array.isArray(parsed.options) || parsed.options.length !== 6) {
      throw new Error('Invalid response format');
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Chat API error:', error);

    // 降级方案：返回默认对话
    const randomMessage = DEFAULT_PARTNER_MESSAGES[Math.floor(Math.random() * DEFAULT_PARTNER_MESSAGES.length)];

    return NextResponse.json({
      partnerMessage: randomMessage,
      options: DEFAULT_OPTIONS,
    });
  }
}
