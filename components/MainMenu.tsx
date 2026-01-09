import React from 'react';
import { GameMode } from '../types';
import { Spade, CircleDollarSign, Trophy, Zap, Flag, Club, Skull, Dices } from 'lucide-react';

interface MainMenuProps {
  setMode: (mode: GameMode) => void;
}

const CATEGORIES = [
  {
    title: "Il Tavolo Verde",
    description: "Strategia e Classici",
    games: [
      {
        id: 'blackjack',
        title: 'Blackjack',
        desc: 'Sfida il banco a 21',
        icon: Spade,
        color: 'text-purple-400',
        borderColor: 'border-purple-500/30 group-hover:border-purple-500',
        shadow: 'group-hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]',
        bgGradient: 'from-purple-900/20',
      },
      {
        id: 'poker',
        title: 'Video Poker',
        desc: 'Jacks or Better',
        icon: Club,
        color: 'text-blue-400',
        borderColor: 'border-blue-500/30 group-hover:border-blue-500',
        shadow: 'group-hover:shadow-[0_0_30px_rgba(59,130,246,0.3)]',
        bgGradient: 'from-blue-900/20',
      },
      {
        id: 'roulette',
        title: 'Roulette',
        desc: 'La ruota della fortuna',
        icon: CircleDollarSign,
        color: 'text-red-400',
        borderColor: 'border-red-500/30 group-hover:border-red-500',
        shadow: 'group-hover:shadow-[0_0_30px_rgba(239,68,68,0.3)]',
        bgGradient: 'from-red-900/20',
      },
    ]
  },
  {
    title: "Pura Fortuna",
    description: "Dadi, Slot e Corse",
    games: [
      {
        id: 'slots',
        title: 'Slots',
        desc: 'Jackpot al Neon',
        icon: Zap,
        color: 'text-yellow-400',
        borderColor: 'border-yellow-500/30 group-hover:border-yellow-500',
        shadow: 'group-hover:shadow-[0_0_30px_rgba(234,179,8,0.3)]',
        bgGradient: 'from-yellow-900/20',
      },
      {
        id: 'dice',
        title: 'Dadi',
        desc: '7 Up 7 Down',
        icon: Dices,
        color: 'text-orange-400',
        borderColor: 'border-orange-500/30 group-hover:border-orange-500',
        shadow: 'group-hover:shadow-[0_0_30px_rgba(249,115,22,0.3)]',
        bgGradient: 'from-orange-900/20',
      },
      {
        id: 'horserace',
        title: 'Ippodromo',
        desc: 'Scommesse sui cavalli',
        icon: Flag,
        color: 'text-green-400',
        borderColor: 'border-green-500/30 group-hover:border-green-500',
        shadow: 'group-hover:shadow-[0_0_30px_rgba(34,197,94,0.3)]',
        bgGradient: 'from-green-900/20',
      },
    ]
  },
  {
    title: "High Stakes",
    description: "Per chi ama il rischio estremo",
    games: [
      {
        id: 'russianroulette',
        title: 'Roulette Russa',
        desc: 'Sopravvivenza',
        icon: Skull,
        color: 'text-zinc-200',
        borderColor: 'border-zinc-400/30 group-hover:border-zinc-400',
        shadow: 'group-hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]',
        bgGradient: 'from-zinc-800/40',
      }
    ]
  }
];

export const MainMenu: React.FC<MainMenuProps> = ({ setMode }) => {
  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-80px)] bg-[#050505] relative px-4 pb-12">
      
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-900/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-900/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="text-center py-12 z-10">
        <h2 className="text-5xl md:text-7xl font-bold text-white mb-4 serif tracking-widest drop-shadow-2xl">
          CASINO <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">ROYALE</span>
        </h2>
        <div className="flex items-center justify-center gap-2 text-zinc-500 text-sm font-light tracking-[0.3em] uppercase animate-pulse">
            <Trophy size={14} /> <span>Scegli la tua sfida</span> <Trophy size={14} />
        </div>
      </div>

      <div className="w-full max-w-7xl z-10 space-y-12">
        {CATEGORIES.map((category, catIdx) => (
          <div key={catIdx} className="animate-fade-in" style={{ animationDelay: `${catIdx * 150}ms` }}>
            <div className="flex items-end gap-4 mb-6 px-2 border-b border-white/5 pb-2">
                <h3 className="text-2xl font-bold text-white serif">{category.title}</h3>
                <span className="text-zinc-500 text-sm mb-1 hidden sm:inline-block">{category.description}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.games.map((game) => (
                <button
                  key={game.id}
                  onClick={() => setMode(game.id as any)}
                  className={`group relative h-48 bg-zinc-900/50 hover:bg-zinc-900 rounded-xl border ${game.borderColor} transition-all duration-300 hover:-translate-y-1 ${game.shadow} overflow-hidden flex items-center p-6 text-left`}
                >
                  {/* Background Gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${game.bgGradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                  
                  {/* Icon Container */}
                  <div className="mr-6 relative z-10 transform group-hover:scale-110 transition-transform duration-300">
                      <div className="p-4 rounded-full bg-black/40 border border-white/5 group-hover:border-white/20 transition-colors">
                        <game.icon size={40} className={game.color} />
                      </div>
                  </div>

                  {/* Text */}
                  <div className="relative z-10">
                      <h4 className={`text-xl font-bold text-white mb-1 group-hover:text-white transition-colors`}>{game.title}</h4>
                      <p className="text-zinc-500 text-xs uppercase tracking-wider group-hover:text-zinc-400">{game.desc}</p>
                      
                      <div className="mt-3 inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-zinc-600 group-hover:text-white transition-colors border border-zinc-800 group-hover:border-white/30 rounded-full px-3 py-1">
                          Gioca Ora
                      </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      <div className="h-12"></div>
    </div>
  );
};