'use client';

import { useEffect, useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, HeartCrack, Volume2, VolumeX, CheckCircle, LogIn } from 'lucide-react';

export function GameOverScreen() {
  const { gameState, resetGame, user } = useGame();
  const [audioUri, setAudioUri] = useState<string | undefined>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordSaved, setRecordSaved] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const isWon = gameState.won;

  // 保存游戏记录
  useEffect(() => {
    const saveGameRecord = async () => {
      if (!user) {
        setSaveMessage('登录后可保存你的游戏记录');
        return;
      }

      try {
        const response = await fetch('/api/game/records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenario: gameState.scenario?.title || '未知场景',
            final_score: gameState.affection,
            result: isWon ? 'win' : 'lose',
          }),
        });

        if (response.ok) {
          setRecordSaved(true);
          setSaveMessage('您的游戏记录已经保存');
        } else {
          console.error('Failed to save game record');
        }
      } catch (error) {
        console.error('Save game record error:', error);
      }
    };

    // 只在第一次加载时保存
    saveGameRecord();
  }, [user, gameState.scenario, gameState.affection, isWon]);

  // 生成结束语语音
  useEffect(() => {
    const generateEndVoice = async () => {
      const lastMessage = gameState.messages[gameState.messages.length - 1];

      if (!lastMessage || !gameState.voiceType) {
        return;
      }

      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: lastMessage.content,
            speaker: gameState.voiceType,
            uid: `end-${Date.now()}`,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setAudioUri(data.audioUri);
        }
      } catch (error) {
        console.error('Failed to generate end voice:', error);
      }
    };

    generateEndVoice();
  }, [gameState.messages, gameState.voiceType]);

  // 自动播放语音
  useEffect(() => {
    if (audioUri && !isPlaying) {
      setIsPlaying(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUri]);

  const toggleAudio = () => {
    if (audioUri) {
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardContent className="pt-8 pb-8 px-6">
          {/* 动画图标 */}
          <div className="flex justify-center mb-6">
            {isWon ? (
              <Heart className="w-24 h-24 text-pink-500 fill-current animate-pulse" />
            ) : (
              <HeartCrack className="w-24 h-24 text-gray-500" />
            )}
          </div>

          {/* 标题 */}
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-2">
              {isWon ? '🎉 通关成功！' : '💔 游戏结束'}
            </h1>
            <p className={`text-lg ${isWon ? 'text-pink-600' : 'text-gray-600'}`}>
              {isWon ? '太棒了！你成功哄好了TA！' : '很遗憾，你没能哄好TA...'}
            </p>
          </div>

          {/* 最后一条消息 */}
          {gameState.messages.length > 0 && (
            <div className="bg-white rounded-lg p-4 mb-6 border-2 border-gray-100">
              <p className="text-gray-700 text-center whitespace-pre-wrap">
                {gameState.messages[gameState.messages.length - 1].content}
              </p>

              {/* 语音播放按钮 */}
              {audioUri && (
                <div className="flex justify-center mt-3 pt-3 border-t border-gray-200">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleAudio}
                    className="h-8"
                  >
                    {isPlaying ? (
                      <VolumeX className="w-4 h-4 mr-1" />
                    ) : (
                      <Volume2 className="w-4 h-4 mr-1" />
                    )}
                    {isPlaying ? '暂停' : '播放'}
                  </Button>
                  <audio
                    src={audioUri}
                    onEnded={() => setIsPlaying(false)}
                    autoPlay={isPlaying}
                  />
                </div>
              )}
            </div>
          )}

          {/* 结果信息 */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">最终好感度</span>
              <span
                className={`text-lg font-bold ${
                  gameState.affection >= 80
                    ? 'text-green-600'
                    : gameState.affection >= 0
                    ? 'text-blue-600'
                    : 'text-red-600'
                }`}
              >
                {gameState.affection}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">使用轮数</span>
              <span className="text-lg font-bold text-gray-700">
                {gameState.step}
              </span>
            </div>
          </div>

          {/* 保存提示 */}
          {saveMessage && (
            <div
              className={`rounded-lg p-4 mb-6 flex items-center gap-2 ${
                recordSaved
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-amber-50 border border-amber-200 text-amber-700'
              }`}
            >
              {recordSaved ? (
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
              ) : (
                <LogIn className="w-5 h-5 flex-shrink-0" />
              )}
              <span className="text-sm font-medium">{saveMessage}</span>
            </div>
          )}

          {/* 分享提示（仅成功时显示） */}
          {isWon && (
            <p className="text-center text-gray-600 mb-6">
              分享给朋友试试？👇
            </p>
          )}

          {/* 重玩按钮 */}
          <Button
            onClick={resetGame}
            className={`w-full h-12 text-lg font-bold ${
              isWon
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600'
                : 'bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700'
            }`}
          >
            <Heart className="w-5 h-5 mr-2 fill-current" />
            再来一次
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
