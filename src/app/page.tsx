'use client';

import { GameProvider, useGame } from '@/context/GameContext';
import { StartScreen } from '@/components/StartScreen';
import { GameScreen } from '@/components/GameScreen';
import { GameOverScreen } from '@/components/GameOverScreen';
import { BlogList } from '@/components/BlogList';
import { BlogDetail } from '@/components/BlogDetail';
import { LoginPage } from '@/components/LoginPage';
import { RegisterPage } from '@/components/RegisterPage';
import { ProfilePage } from '@/components/ProfilePage';
import { LeaderboardPage } from '@/components/LeaderboardPage';

function GameApp() {
  const { currentView } = useGame();

  // 根据当前视图显示不同界面
  switch (currentView) {
    case 'start':
      return <StartScreen />;
    case 'game':
      return <GameScreen />;
    case 'gameOver':
      return <GameOverScreen />;
    case 'blogList':
      return <BlogList />;
    case 'blogDetail':
      return <BlogDetail />;
    case 'login':
      return <LoginPage />;
    case 'register':
      return <RegisterPage />;
    case 'profile':
      return <ProfilePage />;
    case 'leaderboard':
      return <LeaderboardPage />;
    default:
      return <StartScreen />;
  }
}

export default function Home() {
  return (
    <GameProvider>
      <GameApp />
    </GameProvider>
  );
}
