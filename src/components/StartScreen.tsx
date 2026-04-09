'use client';

import { useGame } from '@/context/GameContext';
import { SCENARIOS, VOICE_CONFIGS, type Scenario, type VoiceType } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, BookOpen, LogIn, UserPlus, LogOut, Trophy } from 'lucide-react';

export function StartScreen() {
  const { gameState, setGender, setScenario, setVoiceType, startGame, navigateToBlogList, navigateToLogin, navigateToRegister, logout, user, navigateToProfile, navigateToLeaderboard } = useGame();

  const canStart = gameState.gender && gameState.scenario && gameState.voiceType;

  const handleStart = async () => {
    if (canStart) {
      await startGame();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center pb-2">
          {/* 顶部导航栏 */}
          <div className="flex justify-between items-center mb-4 px-2">
            {/* 左侧：排行榜入口 */}
            <div className="flex-1 flex justify-start">
              <Button
                variant="ghost"
                size="sm"
                className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                onClick={navigateToLeaderboard}
              >
                <Trophy className="w-4 h-4 mr-1" />
                排行榜
              </Button>
            </div>

            {/* 中间：Logo */}
            <div className="flex justify-center">
              <Heart className="w-16 h-16 text-pink-500 fill-current" />
            </div>

            {/* 右侧：用户状态 */}
            <div className="flex-1 flex justify-end gap-2">
              {user ? (
                <div className="flex items-center gap-2">
                  <div
                    className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-pink-50 to-purple-50 rounded-full border border-pink-200 cursor-pointer hover:border-purple-400 hover:shadow-md transition-all"
                    onClick={navigateToProfile}
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {user.username}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    className="h-8 text-gray-600 hover:text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4 mr-1" />
                    退出
                  </Button>
                </div>
              ) : (
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={navigateToLogin}
                    className="h-8 text-gray-600 hover:text-purple-600 hover:bg-purple-50"
                  >
                    <LogIn className="w-4 h-4 mr-1" />
                    登录
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={navigateToRegister}
                    className="h-8 border-purple-300 text-purple-600 hover:bg-purple-50 hover:border-purple-400"
                  >
                    <UserPlus className="w-4 h-4 mr-1" />
                    注册
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* 标题区域 */}
          <div>
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent mb-2">
              哄哄模拟器
            </CardTitle>
            <p className="text-gray-600 text-base">
              在10轮内把生气的TA哄好！
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* 选择性别 */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">
              对方性别
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={gameState.gender === 'female' ? 'default' : 'outline'}
                onClick={() => setGender('female')}
                className={`h-20 text-lg ${
                  gameState.gender === 'female'
                    ? 'bg-pink-500 hover:bg-pink-600'
                    : ''
                }`}
              >
                👩 女生
              </Button>
              <Button
                variant={gameState.gender === 'male' ? 'default' : 'outline'}
                onClick={() => setGender('male')}
                className={`h-20 text-lg ${
                  gameState.gender === 'male' ? 'bg-blue-500 hover:bg-blue-600' : ''
                }`}
              >
                👨 男生
              </Button>
            </div>
          </div>

          {/* 选择场景 */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">
              选择场景
            </label>
            <div className="grid grid-cols-1 gap-2">
              {SCENARIOS.map((scenario: Scenario) => (
                <Button
                  key={scenario.id}
                  variant={gameState.scenario?.id === scenario.id ? 'default' : 'outline'}
                  onClick={() => setScenario(scenario)}
                  className={`h-auto py-3 px-4 text-left justify-start ${
                    gameState.scenario?.id === scenario.id
                      ? 'bg-purple-500 hover:bg-purple-600'
                      : ''
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-medium">{scenario.title}</span>
                    <span className="text-xs opacity-80 mt-1">
                      {scenario.description}
                    </span>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {/* 选择语音类型 */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">
              选择语音
            </label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(VOICE_CONFIGS)
                .filter(([, config]) => config.gender === gameState.gender)
                .map(([voiceType, config]) => (
                  <Button
                    key={voiceType}
                    variant={gameState.voiceType === voiceType ? 'default' : 'outline'}
                    onClick={() => setVoiceType(voiceType as VoiceType)}
                    className={`h-16 ${
                      gameState.voiceType === voiceType
                        ? gameState.gender === 'female'
                          ? 'bg-pink-500 hover:bg-pink-600'
                          : 'bg-blue-500 hover:bg-blue-600'
                        : ''
                    }`}
                  >
                    {config.label}
                  </Button>
                ))}
            </div>
          </div>

          {/* 开始游戏按钮 */}
          <Button
            onClick={handleStart}
            disabled={!canStart}
            className="w-full h-14 text-xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 disabled:opacity-50"
          >
            <Heart className="w-6 h-6 mr-2 fill-current" />
            开始游戏
          </Button>

          {/* 恋爱攻略按钮 */}
          <Button
            onClick={navigateToBlogList}
            variant="outline"
            className="w-full h-14 text-xl font-bold border-2 border-purple-300 hover:border-purple-400 hover:bg-purple-50"
          >
            <BookOpen className="w-6 h-6 mr-2" />
            恋爱攻略 💡
          </Button>

          {/* 排行榜按钮 */}
          <Button
            onClick={navigateToLeaderboard}
            variant="outline"
            className="w-full h-14 text-xl font-bold border-2 border-amber-300 hover:border-amber-400 hover:bg-amber-50"
          >
            <Trophy className="w-6 h-6 mr-2" />
            排行榜 🏆
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
