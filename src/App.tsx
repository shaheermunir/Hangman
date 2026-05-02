/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, RefreshCw, Settings, Info, Skull, HelpCircle, Lightbulb } from "lucide-react";
import { WORDS, Difficulty, MAX_MISTAKES, WordEntry } from "./constants";

export default function App() {
  const [theme, setTheme] = useState<"cyberpunk" | "retro" | "minimal">("cyberpunk");
  const usedWordsRef = useRef<string[]>([]);
  const [currentWord, setCurrentWord] = useState<WordEntry | null>(null);
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [score, setScore] = useState({ wins: 0, losses: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Auto-calculate difficulty based on wins
  const difficulty: Difficulty = score.wins < 3 ? "easy" : score.wins < 6 ? "medium" : "hard";

  // Initialize game
  const startNewGame = useCallback(() => {
    let wordList = WORDS[difficulty].filter(w => !usedWordsRef.current.includes(w.word));
    
    // If all words in this difficulty are used, reset only this difficulty's tracking or just clear all
    if (wordList.length === 0) {
      usedWordsRef.current = []; // Reset to allow repeating if pool is exhausted
      wordList = WORDS[difficulty];
    }
    
    const newWordEntry = wordList[Math.floor(Math.random() * wordList.length)];
    const wordStr = newWordEntry.word;
    
    usedWordsRef.current.push(wordStr);
    
    // Reveal ~25% of unique letters as initial hints
    const uniqueLetters = Array.from(new Set(wordStr.split("")));
    const numToReveal = Math.max(1, Math.floor(uniqueLetters.length * 0.25));
    const shuffled = [...uniqueLetters].sort(() => 0.5 - Math.random());
    const revealed = shuffled.slice(0, numToReveal);

    setCurrentWord(newWordEntry);
    setGuessedLetters(revealed);
    setGameOver(false);
    setWon(false);
    setShowHint(true);
  }, [difficulty]);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const word = currentWord?.word || "";
  const initialRevealed = currentWord ? Array.from(new Set(word.split(""))).filter(l => guessedLetters.includes(l) && !guessedLetters.slice(guessedLetters.indexOf(l) + 1).includes(l)) : []; 
  // Note: Since I don't store "initial" separately in state yet, I'll just style all guessed letters as active.
  // Let's improve the state to distinguish initial clues.

  const mistakes = guessedLetters.filter(l => !word.includes(l)).length;
  const isWinner = word.length > 0 && word.split("").every(l => guessedLetters.includes(l));
  const isLoser = mistakes >= MAX_MISTAKES;

  useEffect(() => {
    if (isWinner) {
      setWon(true);
      setGameOver(true);
      setScore(prev => ({ ...prev, wins: prev.wins + 1 }));
    } else if (isLoser) {
      setWon(false);
      // Delay game over to allow hangman animation to complete
      const timer = setTimeout(() => {
        setGameOver(true);
        setScore({ wins: 0, losses: 0 });
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isWinner, isLoser]);

  const handleGuess = useCallback((letter: string) => {
    if (gameOver || isWinner || isLoser || guessedLetters.includes(letter)) return;
    setGuessedLetters(prev => [...prev, letter]);
  }, [gameOver, isWinner, isLoser, guessedLetters]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const char = e.key.toUpperCase();
      if (/^[A-Z]$/.test(char)) {
        handleGuess(char);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleGuess]);

  return (
    <div className={`w-full min-h-screen p-4 md:p-8 flex flex-col font-sans transition-all duration-500 theme-${theme} ${theme === 'cyberpunk' ? 'bg-bento-bg' : ''}`}>
      {theme === 'cyberpunk' && <div className="scanline" />}
      
      {/* HEADER SECTION */}
      <header className="flex justify-between items-end mb-6 md:mb-8 shrink-0">
        <div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tighter neon-text-gradient uppercase">
            Hangman
          </h1>
          <p className="text-slate-500 font-mono text-[10px] md:text-xs uppercase tracking-widest mt-1">
            System: Active
          </p>
        </div>
        <div className="flex gap-2 md:gap-4">
          <div className="bento-card !rounded-xl md:!rounded-2xl p-2 md:p-3 px-3 md:px-5 shadow-sm">
            <span className="block text-[8px] md:text-[10px] text-fuchsia-400 font-bold uppercase mb-0.5 md:mb-1 tracking-tighter">Win Rate</span>
            <span className="text-sm md:text-xl font-mono leading-none">
              {score.wins + score.losses > 0 
                ? Math.round((score.wins / (score.wins + score.losses)) * 100) 
                : 0}%
            </span>
          </div>
        </div>
      </header>

      {/* RESPONSIVE BENTO GRID */}
      <main className="flex flex-col md:grid md:grid-cols-12 md:grid-rows-6 gap-4 md:gap-6 flex-grow min-h-0">
        
        {/* MAIN STAGE (8x4 on Desktop) */}
        <div className="order-1 md:order-none md:col-span-8 md:row-span-4 bento-card relative flex flex-col items-center justify-center p-6 md:p-8 min-h-[300px] md:min-h-0">
          <div className="absolute top-4 left-4 md:top-6 md:left-6 flex items-center gap-2">
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest">Main Stage</span>
          </div>
          
          <div className="w-full flex justify-center mb-6 md:mb-8">
            <motion.div
              animate={isLoser ? { y: 200, opacity: 0 } : { y: 0, opacity: 1 }}
              transition={{ delay: 1, duration: 0.5 }}
            >
              <HangmanDrawing mistakes={mistakes} theme={theme} />
            </motion.div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 md:gap-4">
            {word.split("").map((letter, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <motion.span
                  initial={false}
                  animate={{ 
                    opacity: guessedLetters.includes(letter) || gameOver ? 1 : 0,
                    y: guessedLetters.includes(letter) || gameOver ? 0 : 5
                  }}
                  className={`w-8 h-10 md:w-12 md:h-14 text-2xl md:text-5xl font-black flex items-center justify-center transition-colors ${
                    guessedLetters.includes(letter) ? "text-cyan-400" : "text-fuchsia-500/50"
                  }`}
                >
                  {guessedLetters.includes(letter) || gameOver ? letter : ""}
                </motion.span>
                <div className={`w-8 h-0.5 md:w-12 md:h-1 bg-gradient-to-r rounded-full ${
                  guessedLetters.includes(letter) ? "from-cyan-400 to-cyan-500" : "from-slate-700 to-slate-800"
                }`} title="character hint of word should be visible here" />
              </div>
            ))}
          </div>
        </div>

        {/* INPUT TERMINAL (4x6 on Desktop) */}
        <div className="order-3 md:order-none md:col-span-4 md:row-span-6 bento-card p-4 md:p-6 flex flex-col min-h-[400px] md:min-h-0">
          <span className="text-[10px] text-fuchsia-400 font-bold uppercase tracking-widest mb-4 flex items-center gap-2 shrink-0">
            <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-500" />
            Input Terminal
          </span>
          <div className="grid grid-cols-4 md:grid-rows-[repeat(7,1fr)] gap-1 md:gap-1.5 flex-grow min-h-0">
            {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => {
              const isGuessed = guessedLetters.includes(letter);
              const isCorrect = isGuessed && word.includes(letter);
              const isWrong = isGuessed && !word.includes(letter);
              
              return (
                <button
                  key={letter}
                  disabled={isGuessed || gameOver}
                  onClick={() => handleGuess(letter)}
                  className={`rounded-lg md:rounded-xl flex items-center justify-center font-black text-sm md:text-lg transition-all border p-2 md:p-0 ${
                    isCorrect 
                      ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]" 
                      : isWrong
                      ? "bg-slate-800 border-slate-700 text-slate-700 grayscale opacity-50"
                      : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:bg-cyan-500/20 hover:text-cyan-400 hover:border-cyan-500/50"
                  } disabled:cursor-not-allowed`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center shrink-0">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Lives</span>
            <div className="flex gap-1 md:gap-1.5">
               {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
                 <div 
                    key={i}
                    className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-colors duration-500 ${
                      i < (MAX_MISTAKES - mistakes) ? "bg-fuchsia-500 shadow-[0_0_8px_rgba(217,70,239,0.5)]" : "bg-slate-700"
                    }`}
                 />
               ))}
            </div>
          </div>
        </div>

        {/* WIN STREAK (3x2 on Desktop) */}
        <div className="order-2 md:order-none md:col-span-3 md:row-span-2 bg-gradient-to-br from-fuchsia-600/10 to-transparent border border-fuchsia-500/20 rounded-2xl md:rounded-[2rem] p-4 md:p-6 flex flex-col justify-center">
          <span className="text-[8px] md:text-[10px] text-fuchsia-400 font-bold uppercase tracking-widest block mb-1">Win Streak</span>
          <div className="text-2xl md:text-4xl font-mono font-black text-white">x{score.wins}.0</div>
          <div className="w-full bg-slate-800 h-1 md:h-1.5 rounded-full mt-2 md:mt-4 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(score.wins / (score.wins + score.losses || 1)) * 100}%` }}
              className="bg-fuchsia-500 h-full" 
            />
          </div>
        </div>

        {/* INTEL PANEL (5x2 on Desktop) */}
        <div className="order-4 md:order-none md:col-span-5 md:row-span-2 bento-card p-4 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between relative gap-4">
          <div className="flex flex-col max-w-full sm:max-w-[70%]">
            <span className="text-xs md:text-sm text-slate-400 font-bold uppercase tracking-wider block mb-1 flex items-center gap-1.5 transition-colors">
              <Lightbulb className="w-4 h-4 text-cyan-400" /> Hint
            </span>
            <span className="text-base md:text-xl font-bold text-white tracking-tight italic opacity-95 leading-snug">
              "{currentWord?.hint}"
            </span>
            <div className="flex flex-col mt-2 gap-1">
              <span className="text-xs md:text-sm text-slate-500 font-medium uppercase tracking-tight">
                Category: <span className="text-slate-300">{currentWord?.category}</span>
              </span>
            </div>
          </div>

          <button 
            onClick={() => startNewGame()}
            className="w-full sm:w-auto bg-white text-slate-950 px-6 md:px-8 py-3 md:py-5 rounded-xl md:rounded-[1.5rem] font-black uppercase text-xs md:text-sm hover:scale-105 active:scale-95 transition-all shadow-xl shrink-0"
          >
            Restart
          </button>
        </div>
      </main>

      {/* OVERLAYS & MODALS */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-bg/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className={`max-w-md w-full bento-card bg-slate-950 p-10 border-2 ${won ? "border-cyan-400" : "border-fuchsia-500"}`}
            >
              <div className="flex flex-col items-center text-center">
                {won ? (
                  <>
                    <div className="w-20 h-20 bg-cyan-400/20 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,211,238,0.4)]">
                      <Trophy className="w-10 h-10 text-cyan-400" />
                    </div>
                    <h2 className="text-4xl font-black text-cyan-400 neon-text-gradient mb-2 uppercase italic">Correct Guess</h2>
                    <p className="text-slate-400 mb-8 font-mono">IDENTIFIED WORD: <span className="text-white font-bold">{word}</span></p>
                  </>
                ) : (
                  <>
                    <div className="w-20 h-20 bg-fuchsia-500/20 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(217,70,239,0.4)]">
                      <Skull className="w-10 h-10 text-fuchsia-400" />
                    </div>
                    <h2 className="text-4xl font-black text-fuchsia-500 neon-text-gradient mb-2 uppercase italic">Game Over</h2>
                    <p className="text-slate-400 mb-8 font-mono">YOU RAN OUT OF LIVES. WORD WAS: <span className="text-white font-bold">{word}</span></p>
                  </>
                )}

                <button
                  onClick={() => startNewGame()}
                  className={`group relative px-8 py-4 w-full overflow-hidden rounded-2xl font-black uppercase tracking-widest transition-all duration-300 ${
                    won ? "bg-cyan-400 text-slate-950" : "bg-fuchsia-500 text-white"
                  }`}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                    {won ? "Guess next word" : "Try Again"}
                  </span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-4 right-4 flex gap-4 text-slate-500">
        <Info className="w-5 h-5 hover:text-cyan-400 cursor-pointer transition-colors" />
        <Settings 
          className={`w-5 h-5 hover:text-cyan-400 cursor-pointer transition-all ${showSettings ? 'rotate-90 text-cyan-400' : ''}`} 
          onClick={() => setShowSettings(!showSettings)}
        />
      </div>

      <AnimatePresence>
        {showSettings && (
          <motion.div
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: 10 }}
             className="fixed bottom-16 right-4 z-[60] bento-card bg-slate-900 p-4 border border-slate-800 shadow-2xl min-w-[200px]"
          >
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest block mb-4">Design Selection</span>
            <div className="space-y-2">
              {(["cyberpunk", "retro", "minimal"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => { setTheme(t); setShowSettings(false); }}
                  className={`w-full text-left px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
                    theme === t ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// HANGMAN DRAWING COMPONENT
function HangmanDrawing({ mistakes, theme }: { mistakes: number, theme: string }) {
  const partsColor = theme === 'retro' ? '#33ff33' : theme === 'minimal' ? '#0f172a' : '#22d3ee';
  const accentColor = theme === 'retro' ? '#33ff33' : theme === 'minimal' ? '#64748b' : '#d946ef';

  const BODY_PARTS = [
    // Head
    <motion.circle 
      key="head" cx="200" cy="80" r="25" 
      stroke={partsColor} strokeWidth="4" fill="none"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.8 }}
    />,
    // Body
    <motion.line 
      key="body" x1="200" y1="105" x2="200" y2="190" 
      stroke={partsColor} strokeWidth="4"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.8 }}
    />,
    // Right Arm
    <motion.line 
      key="ra" x1="200" y1="120" x2="250" y2="160" 
      stroke={accentColor} strokeWidth="4"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.8 }}
    />,
    // Left Arm
    <motion.line 
      key="la" x1="200" y1="120" x2="150" y2="160" 
      stroke={accentColor} strokeWidth="4"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.8 }}
    />,
    // Right Leg
    <motion.line 
      key="rl" x1="200" y1="190" x2="240" y2="250" 
      stroke="rgba(255,255,255,0.4)" strokeWidth="4"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.8 }}
    />,
    // Left Leg
    <motion.line 
      key="ll" x1="200" y1="190" x2="160" y2="250" 
      stroke="rgba(255,255,255,0.4)" strokeWidth="4"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.8 }}
    />,
  ];

  const isLastLife = mistakes === MAX_MISTAKES - 1;
  const isDead = mistakes === MAX_MISTAKES;

  return (
    <motion.div 
      animate={isDead ? {
        rotate: [0, -1, 1, -1, 0],
        y: [0, 2, 0]
      } : isLastLife ? { 
        opacity: [1, 0.4, 1],
        scale: [1, 1.02, 1],
        filter: ["drop-shadow(0 0 0px transparent)", "drop-shadow(0 0 10px #f43f5e)", "drop-shadow(0 0 0px transparent)"]
      } : {}}
      transition={isDead ? {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      } : isLastLife ? { 
        repeat: Infinity, 
        duration: 0.8,
        ease: "easeInOut"
      } : {}}
      className="relative w-full max-w-[180px] md:max-w-[220px] aspect-square"
    >
      <svg viewBox="0 0 300 300" className="w-full h-full">
        {/* Structure */}
        <line x1="20" y1="280" x2="280" y2="280" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className={`transition-colors duration-300 ${isDead ? "text-red-600 opacity-60" : isLastLife ? "text-red-500 opacity-40" : "opacity-10"}`} />
        <line x1="80" y1="280" x2="80" y2="20" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className={`transition-colors duration-300 ${isDead ? "text-red-600 opacity-60" : isLastLife ? "text-red-500 opacity-40" : "opacity-10"}`} />
        <line x1="80" y1="20" x2="200" y2="20" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className={`transition-colors duration-300 ${isDead ? "text-red-600 opacity-60" : isLastLife ? "text-red-500 opacity-40" : "opacity-10"}`} />
        <line x1="200" y1="20" x2="200" y2="55" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className={`transition-colors duration-300 ${isDead ? "text-red-600 opacity-60" : isLastLife ? "text-red-500 opacity-40" : "opacity-10"}`} />
        
        {/* Dynamic Body Parts */}
        {BODY_PARTS.slice(0, mistakes)}
      </svg>
    </motion.div>
  );
}
