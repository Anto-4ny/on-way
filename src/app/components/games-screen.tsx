import React, { useState } from 'react';
import { Gamepad2, Zap, Trophy, ArrowLeft } from 'lucide-react';
import { useAuth } from './auth-provider';
import { apiCall } from '../../utils/supabase-client';
import { toast } from 'sonner';

interface GamesScreenProps {
  onBack: () => void;
}

export function GamesScreen({ onBack }: GamesScreenProps) {
  const { profile, refreshProfile } = useAuth();
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameActive, setGameActive] = useState(false);

  const startGame = () => {
    setGameActive(true);
    setPlaying(true);
    setScore(0);
    setTimeLeft(30);
    setTarget(Math.floor(Math.random() * 4));

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          endGame();
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const endGame = async () => {
    setGameActive(false);
    setPlaying(false);

    const coinsEarned = Math.floor(score / 10);
    
    if (coinsEarned > 0) {
      try {
        await apiCall('/coins/award', {
          method: 'POST',
          body: JSON.stringify({ amount: coinsEarned, reason: 'tap_game' }),
        });
        await refreshProfile();
        toast.success(`You earned ${coinsEarned} coins! 🎉`);
      } catch (error) {
        console.error('Failed to award coins:', error);
      }
    } else {
      toast.info('Try to score more to earn coins!');
    }
  };

  const handleTap = (index: number) => {
    if (!gameActive) return;
    
    if (index === target) {
      setScore((prev) => prev + 10);
      setTarget(Math.floor(Math.random() * 4));
    } else {
      setScore((prev) => Math.max(0, prev - 5));
    }
  };

  return (
    <div className="pb-24 px-4 pt-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onBack}
          className="p-2 rounded-xl hover:bg-gray-100 transition"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Mini Games</h1>
          <p className="text-sm text-gray-500">Play games to earn coins</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-yellow-600">
            <Zap className="w-5 h-5 fill-yellow-600" />
            <span className="font-bold">{profile?.coins || 0}</span>
          </div>
        </div>
      </div>

      {/* Tap Game */}
      <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-6 text-white shadow-xl mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Gamepad2 className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-bold">Tap Challenge</h2>
            <p className="text-white/80 text-sm">Tap the glowing square!</p>
          </div>
        </div>

        {!playing && !gameActive && (
          <div className="text-center py-8">
            <Trophy className="w-16 h-16 mx-auto mb-4 opacity-80" />
            <p className="mb-6">Score 100+ points to earn 10 coins!</p>
            <button
              onClick={startGame}
              className="bg-white text-purple-600 px-8 py-3 rounded-xl font-semibold hover:bg-white/90 transition"
            >
              Start Game
            </button>
          </div>
        )}

        {gameActive && (
          <div>
            <div className="flex justify-between mb-4 text-lg font-bold">
              <div>Score: {score}</div>
              <div>Time: {timeLeft}s</div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              {[0, 1, 2, 3].map((index) => (
                <button
                  key={index}
                  onClick={() => handleTap(index)}
                  className={`h-32 rounded-2xl transition transform active:scale-95 ${
                    index === target
                      ? 'bg-yellow-400 shadow-2xl shadow-yellow-500/50 animate-pulse'
                      : 'bg-white/20 backdrop-blur'
                  }`}
                >
                  {index === target && (
                    <Zap className="w-12 h-12 mx-auto text-purple-600 fill-purple-600" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {!gameActive && playing && (
          <div className="text-center py-8">
            <div className="text-4xl font-bold mb-2">{score}</div>
            <p className="mb-4">Final Score</p>
            <button
              onClick={startGame}
              className="bg-white text-purple-600 px-8 py-3 rounded-xl font-semibold hover:bg-white/90 transition"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Daily Streak */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Daily Streak
        </h3>
        <div className="grid grid-cols-7 gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <div
              key={day}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center ${
                day <= 3
                  ? 'bg-green-100 text-green-600'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              <div className="text-xs font-medium">Day</div>
              <div className="text-lg font-bold">{day}</div>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-4">
          Come back daily to earn bonus coins! Current streak: 3 days 🔥
        </p>
      </div>
    </div>
  );
}
