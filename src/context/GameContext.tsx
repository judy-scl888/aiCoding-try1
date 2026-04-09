'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { GameState, Gender, Scenario, VoiceType, Option } from '@/types/game';
import { INITIAL_AFFECTION, MAX_AFFECTION, MIN_AFFECTION, WIN_AFFECTION, MAX_ROUNDS } from '@/types/game';

// 视图类型
export type ViewType = 'start' | 'game' | 'gameOver' | 'blogList' | 'blogDetail' | 'login' | 'register' | 'profile' | 'leaderboard';

interface UserInfo {
  id: number;
  username: string;
}

interface GameContextType {
  gameState: GameState;
  currentView: ViewType;
  currentBlogId: string | null;
  user: UserInfo | null;
  setGender: (gender: Gender) => void;
  setScenario: (scenario: Scenario) => void;
  setVoiceType: (voiceType: VoiceType) => void;
  startGame: () => Promise<void>;
  selectOption: (option: Option) => Promise<void>;
  resetGame: () => void;
  addPartnerMessage: (content: string, options: Option[]) => void;
  navigateToBlogList: () => void;
  navigateToBlogDetail: (postId: string) => void;
  navigateToLogin: () => void;
  navigateToRegister: () => void;
  navigateToProfile: () => void;
  navigateToLeaderboard: () => void;
  logout: () => Promise<void>;
  navigateBack: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const initialGameState: GameState = {
  step: 0,
  affection: INITIAL_AFFECTION,
  gender: null,
  scenario: null,
  voiceType: null,
  messages: [],
  currentOptions: [],
  gameOver: false,
  won: false,
};

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [currentView, setCurrentView] = useState<ViewType>('start');
  const [currentBlogId, setCurrentBlogId] = useState<string | null>(null);
  const [user, setUser] = useState<{ id: number; username: string } | null>(null);

  const checkUserStatus = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();
      if (response.ok && data.success && data.user) {
        setUser(data.user);
      }
    } catch (error) {
      console.error('Failed to check user status:', error);
    }
  };

  // 检查用户登录状态
  useEffect(() => {
    checkUserStatus();
  }, []);

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setCurrentView('start');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // 设置性别
  const setGender = useCallback((gender: Gender) => {
    setGameState(prev => ({ ...prev, gender }));
  }, []);

  // 设置场景
  const setScenario = useCallback((scenario: Scenario) => {
    setGameState(prev => ({ ...prev, scenario }));
  }, []);

  // 设置语音类型
  const setVoiceType = useCallback((voiceType: VoiceType) => {
    setGameState(prev => ({ ...prev, voiceType }));
  }, []);

  // 添加对方消息和选项
  const addPartnerMessage = useCallback((content: string, options: Option[]) => {
    setGameState(prev => {
      const newMessages = [...prev.messages, { role: 'partner' as const, content }];
      return {
        ...prev,
        messages: newMessages,
        currentOptions: options,
      };
    });
  }, []);

  // 开始游戏
  const startGame = useCallback(async () => {
    setGameState(prev => {
      // ⚠️ 关键实现要点：使用函数式更新避免闭包陷阱
      const gender = prev.gender;
      const scenario = prev.scenario;
      const voiceType = prev.voiceType;

      if (!gender || !scenario || !voiceType) {
        console.error('Missing game config:', { gender, scenario, voiceType });
        return prev;
      }

      return {
        ...prev,
        step: 1,
        messages: [],
        currentOptions: [],
        gameOver: false,
        won: false,
        affection: INITIAL_AFFECTION,
      };
    });

    setCurrentView('game');

    // 触发第一轮对话生成
    // 这里的生成逻辑将在 GameScreen 中的 useEffect 中处理
  }, []);

  // 选择选项
  const selectOption = useCallback(async (option: Option) => {
    setGameState(prev => {
      // ⚠️ 关键实现要点：使用函数式更新避免闭包陷阱
      const newAffection = Math.max(MIN_AFFECTION, Math.min(MAX_AFFECTION, prev.affection + option.score));
      const newMessages = [...prev.messages, { role: 'user' as const, content: option.content }];
      const newStep = prev.step + 1;

      // 检查游戏是否结束
      let gameOver = false;
      let won = false;

      // 胜利条件：10轮内好感度 >= 80
      if (newAffection >= WIN_AFFECTION) {
        gameOver = true;
        won = true;
      }

      // 失败条件：好感度 < -50 或 10轮用完好感度 < 80
      if (newAffection < MIN_AFFECTION || (newStep > MAX_ROUNDS && newAffection < WIN_AFFECTION)) {
        gameOver = true;
        won = false;
      }

      // 如果还没结束但已经超过10轮
      if (newStep > MAX_ROUNDS && !gameOver) {
        gameOver = true;
        won = false;
      }

      return {
        ...prev,
        step: newStep,
        affection: newAffection,
        messages: newMessages,
        currentOptions: [],
        gameOver,
        won,
      };
    });

    // 如果游戏结束，生成结束语
    // 这里的逻辑将在 GameScreen 中的 useEffect 中处理
  }, []);

  // 重置游戏
  const resetGame = useCallback(() => {
    setGameState(initialGameState);
    setCurrentView('start');
  }, []);

  // 导航到博客列表
  const navigateToBlogList = useCallback(() => {
    setCurrentView('blogList');
    setCurrentBlogId(null);
  }, []);

  // 导航到博客详情
  const navigateToBlogDetail = useCallback((postId: string) => {
    setCurrentBlogId(postId);
    setCurrentView('blogDetail');
  }, []);

  // 返回上一页
  const navigateBack = useCallback(() => {
    if (currentView === 'blogDetail') {
      setCurrentView('blogList');
      setCurrentBlogId(null);
    } else if (currentView === 'blogList') {
      setCurrentView('start');
    } else if (currentView === 'login' || currentView === 'register' || currentView === 'profile' || currentView === 'leaderboard') {
      setCurrentView('start');
    } else {
      setCurrentView('start');
    }
  }, [currentView]);

  // 导航到登录页面
  const navigateToLogin = useCallback(() => {
    setCurrentView('login');
  }, []);

  // 导航到注册页面
  const navigateToRegister = useCallback(() => {
    setCurrentView('register');
  }, []);

  // 导航到个人页面
  const navigateToProfile = useCallback(() => {
    setCurrentView('profile');
  }, []);

  // 导航到排行榜页面
  const navigateToLeaderboard = useCallback(() => {
    setCurrentView('leaderboard');
  }, []);

  const value: GameContextType = {
    gameState,
    currentView,
    currentBlogId,
    user,
    setGender,
    setScenario,
    setVoiceType,
    startGame,
    selectOption,
    resetGame,
    addPartnerMessage,
    navigateToBlogList,
    navigateToBlogDetail,
    navigateToLogin,
    navigateToRegister,
    navigateToProfile,
    navigateToLeaderboard,
    logout,
    navigateBack,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
