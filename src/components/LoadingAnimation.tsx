'use client';

import { Heart } from 'lucide-react';
import { useGame } from '@/context/GameContext';

export function LoadingAnimation() {
  const { gameState } = useGame();
  const pronoun = gameState.gender === 'female' ? '她' : '他';

  return (
    <div className="flex flex-col items-center justify-center py-8 gap-3">
      <div className="relative">
        <Heart className="w-12 h-12 text-pink-500 animate-pulse" fill="currentColor" />
      </div>
      <p className="text-gray-600 font-medium">
        {pronoun}正在思考...
      </p>
    </div>
  );
}
