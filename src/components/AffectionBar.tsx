'use client';

import { useGame } from '@/context/GameContext';
import { MAX_ROUNDS, MIN_AFFECTION, MAX_AFFECTION } from '@/types/game';

export function AffectionBar() {
  const { gameState } = useGame();

  // 计算进度百分比（将 -50 到 100 映射到 0 到 100）
  const range = MAX_AFFECTION - MIN_AFFECTION;
  const normalizedAffection = gameState.affection - MIN_AFFECTION;
  const percentage = Math.max(0, Math.min(100, (normalizedAffection / range) * 100));

  // 根据好感度获取颜色
  function getColor(): string {
    if (gameState.affection < 0) return '#ef4444'; // red-500
    if (gameState.affection < 50) return '#eab308'; // yellow-500
    if (gameState.affection < 80) return '#3b82f6'; // blue-500
    return '#22c55e'; // green-500
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-4">
      <div className="bg-white rounded-2xl shadow-lg p-4">
        {/* 轮次显示 */}
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-gray-600">
            第 {Math.min(gameState.step, MAX_ROUNDS)} 轮 / 共 {MAX_ROUNDS} 轮
          </span>
          <span className="text-sm font-medium text-gray-600">
            好感度
          </span>
        </div>

        {/* ⚠️ 关键实现要点：使用原生 div 实现进度条 */}
        <div className="h-6 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${percentage}%`,
              backgroundColor: getColor(),
            }}
          />
        </div>

        {/* 刻度线 */}
        <div className="flex justify-between mt-2 text-xs text-gray-400">
          <span>-50</span>
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>
    </div>
  );
}
