'use client';

import { useEffect, useRef, useState } from 'react';
import { useGame } from '@/context/GameContext';
import { AffectionBar } from '@/components/AffectionBar';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX } from 'lucide-react';
import { SCENARIOS } from '@/types/game';

export function GameScreen() {
  const { gameState, selectOption, addPartnerMessage } = useGame();
  const [isLoading, setIsLoading] = useState(false);
  const [audioUri, setAudioUri] = useState<string | undefined>();
  const [currentAudioMessageId, setCurrentAudioMessageId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const partnerMessageCount = useRef(0);

  const isGeneratingRef = useRef(false);
  const lastGeneratedStep = useRef(0);

  // 生成下一轮对话
  const generateNextRound = async () => {
    // 防止重复生成
    if (isGeneratingRef.current || isLoading || gameState.gameOver) {
      return;
    }

    isGeneratingRef.current = true;
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gender: gameState.gender,
          scenario: gameState.scenario?.title || '',
          messages: gameState.messages,
          affection: gameState.affection,
          step: gameState.step,
          isGameOver: gameState.gameOver,
          won: gameState.won,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate response');
      }

      const data = await response.json();
      addPartnerMessage(data.partnerMessage, data.options);
      lastGeneratedStep.current = gameState.step;
    } catch (error) {
      console.error('Failed to generate next round:', error);
    } finally {
      setIsLoading(false);
      isGeneratingRef.current = false;
    }
  };

  // 生成语音
  const generateVoice = async () => {
    const lastPartnerMessage = gameState.messages[gameState.messages.length - 1];

    if (!lastPartnerMessage || lastPartnerMessage.role !== 'partner' || !gameState.voiceType) {
      return;
    }

    // ⚠️ 关键实现要点：跟踪消息 ID，每轮生成新语音
    const messageId = `${lastPartnerMessage.role}-${lastPartnerMessage.content}-${partnerMessageCount.current}`;

    // 检测新消息
    if (currentAudioMessageId !== messageId && gameState.voiceType) {
      setAudioUri(undefined);
      setCurrentAudioMessageId(messageId);

      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: lastPartnerMessage.content,
            speaker: gameState.voiceType,
            uid: `user-${Date.now()}`,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setAudioUri(data.audioUri);
        }
      } catch (error) {
        console.error('Failed to generate voice:', error);
      }
    }
  };

  // 处理选项选择
  const handleSelectOption = async (option: { id: string; content: string; score: number }) => {
    // 停止语音播放
    setIsPlaying(false);
    setAudioUri(undefined);
    setCurrentAudioMessageId(null);

    await selectOption(option);
  };

  // 播放/暂停语音
  const toggleAudio = () => {
    if (audioUri) {
      if (isPlaying) {
        setIsPlaying(false);
      } else {
        setIsPlaying(true);
      }
    }
  };

  // 触发对话生成
  useEffect(() => {
    if (
      gameState.step > 0 &&
      gameState.currentOptions.length === 0 &&
      !gameState.gameOver &&
      lastGeneratedStep.current !== gameState.step
    ) {
      generateNextRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.step, gameState.currentOptions.length, gameState.gameOver]);

  // 触发语音生成
  useEffect(() => {
    if (!gameState.gameOver && gameState.messages.length > 0) {
      generateVoice();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.messages, gameState.voiceType]);

  // 自动播放语音
  useEffect(() => {
    if (audioUri && !isPlaying && gameState.currentOptions.length > 0) {
      setIsPlaying(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUri]);

  // 获取场景描述
  const getScenarioDescription = () => {
    const scenario = SCENARIOS.find(s => s.id === gameState.scenario?.id);
    return scenario?.description || '';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex flex-col">
      {/* 好感度进度条 */}
      <AffectionBar />

      {/* 对话区域 */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {/* 场景提示 */}
          {gameState.step === 1 && gameState.messages.length === 0 && (
            <div className="text-center py-8">
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg">
                <p className="text-gray-700 text-lg">
                  {getScenarioDescription()}
                </p>
              </div>
            </div>
          )}

          {/* 对话消息 */}
          {gameState.messages.map((message, index) => {
            const isPartner = message.role === 'partner';
            const isLastPartnerMessage = isPartner && index === gameState.messages.length - 1;

            return (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${isPartner ? 'justify-start' : 'justify-end'}`}
              >
                <div className={`flex items-end gap-3 max-w-[80%] ${isPartner ? 'flex-row' : 'flex-row-reverse'}`}>
                  {/* 头像 */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                      isPartner ? 'bg-pink-500' : 'bg-blue-500'
                    }`}
                  >
                    {isPartner ? 'TA' : '我'}
                  </div>

                  {/* 消息气泡 */}
                  <div
                    className={`px-4 py-3 rounded-2xl ${
                      isPartner
                        ? 'bg-white rounded-bl-md shadow-md'
                        : 'bg-blue-500 text-white rounded-br-md'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>

                    {/* 语音播放按钮（仅最后一条对方消息） */}
                    {isLastPartnerMessage && audioUri && !gameState.gameOver && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={toggleAudio}
                          className="h-8 text-xs"
                        >
                          {isPlaying ? (
                            <VolumeX className="w-4 h-4 mr-1" />
                          ) : (
                            <Volume2 className="w-4 h-4 mr-1" />
                          )}
                          {isPlaying ? '暂停' : '播放'}
                        </Button>
                        {/* 隐藏的音频元素 */}
                        <audio
                          src={audioUri}
                          onEnded={() => setIsPlaying(false)}
                          autoPlay={isPlaying}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* 加载动画 */}
          {isLoading && !gameState.gameOver && <LoadingAnimation />}
        </div>
      </div>

      {/* 选项区域 */}
      {!gameState.gameOver && gameState.currentOptions.length > 0 && (
        <div className="bg-white border-t border-gray-200 px-4 py-6">
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-2 gap-3">
              {gameState.currentOptions.map((option) => (
                <Button
                  key={option.id}
                  onClick={() => handleSelectOption(option)}
                  variant="outline"
                  className="h-auto py-4 px-4 text-left justify-start hover:bg-purple-50 hover:border-purple-300 transition-all"
                >
                  <span className="whitespace-pre-wrap text-sm leading-relaxed">
                    {option.content}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
