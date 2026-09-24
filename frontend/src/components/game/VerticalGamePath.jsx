import React from 'react';
import { useApp } from '../../store/AppContext';
import { Check, Star, Lock, Trophy, BookOpen, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

export function VerticalGamePath({ onNodeSelect }) {
  const { setCurrentView, t } = useApp();

  const chapters = [
    {
      id: 'ch-1',
      title: 'Chapter 1: Clean Athlete Foundation',
      subtitle: 'Strict liability, prohibited substances & everyday medications',
      completedCount: 2,
      totalCount: 5,
      nodes: [
        {
          id: 'mod-1',
          order: 1,
          title: 'Anti-Doping Basics',
          desc: 'Strict liability principle & personal duty',
          status: 'completed',
          icon: Check,
          xp: 100
        },
        {
          id: 'mod-2',
          order: 2,
          title: '2026 Prohibited List',
          desc: 'In-competition & out-of-competition bans',
          status: 'completed',
          icon: Check,
          xp: 120
        },
        {
          id: 'mod-3',
          order: 3,
          title: 'Medicine Safety & TUE',
          desc: 'Everyday cold medicines & exemptions',
          status: 'current',
          icon: Star,
          xp: 140
        },
        {
          id: 'mod-4',
          order: 4,
          title: 'Sample Collection & Rights',
          desc: 'Doping control officer testing protocol',
          status: 'locked',
          icon: Lock,
          xp: 150
        },
        {
          id: 'mod-5',
          order: 5,
          title: 'Clean Champion Certificate',
          desc: 'Mastery challenge and division trophy',
          status: 'locked',
          icon: Trophy,
          xp: 200,
          isMilestone: true
        }
      ]
    }
  ];

  const currentChapter = chapters[0];

  const handleNodeClick = (node) => {
    if (onNodeSelect) {
      onNodeSelect(node);
      return;
    }

    if (node.status === 'current' || node.status === 'completed') {
      setCurrentView('journey');
    }
  };

  return (
    <div className="w-full bg-white border-2 border-pc-cream rounded-3xl p-5 sm:p-7 shadow-soft space-y-6">
      
      {/* Chapter Progression Banner */}
      <div className="bg-pc-cream/40 border border-[#e3d1b8] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black font-outfit uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-pc-orange text-white">
              {t('home.chapter_badge', 'CHAPTER 1')}
            </span>
            <span className="text-xs font-bold font-outfit text-pc-orange-dark">
              {currentChapter.completedCount} of {currentChapter.totalCount} {t('home.completed', 'Completed')}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-black font-outfit text-pc-brown m-0">
            {t('home.chapter_1_title', 'Clean Athlete Foundation')}
          </h3>
          <p className="text-xs text-pc-brown-soft m-0">
            {currentChapter.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCurrentView('journey')}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-pc-cream border border-[#e3d1b8] text-xs font-bold font-outfit text-pc-brown transition-colors shadow-2xs cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-pc-orange" />
          <span>{t('home.view_learning_map', 'LEARNING MAP')}</span>
          <ChevronRight className="w-3 h-3 text-pc-brown-soft" />
        </button>
      </div>

      {/* Vertical Stepping Nodes Trail */}
      <div className="relative py-4 flex flex-col items-center">
        {currentChapter.nodes.map((node, index) => {
          const isCompleted = node.status === 'completed';
          const isCurrent = node.status === 'current';
          const isLocked = node.status === 'locked';
          const Icon = node.icon;
          const isLast = index === currentChapter.nodes.length - 1;

          // Gentle staggered horizontal offset for playful stepping path
          const offsetClass = index % 2 === 1 ? 'translate-x-3 sm:translate-x-6' : index % 2 === 0 && index !== 0 ? '-translate-x-3 sm:-translate-x-6' : '';

          return (
            <React.Fragment key={node.id}>
              {/* Stepping Node Container */}
              <div className={clsx('relative flex flex-col items-center z-10 transition-transform', offsetClass)}>
                
                {/* Active "START" Speech Bubble */}
                {isCurrent && (
                  <div className="absolute -top-9 flex flex-col items-center z-20 pointer-events-none">
                    <div className="bg-pc-orange text-white text-[10px] font-black font-outfit uppercase tracking-widest px-3 py-1 rounded-full shadow-sm animate-bounce">
                      {t('home.start_badge', 'START')}
                    </div>
                    <div className="w-2 h-2 bg-pc-orange rotate-45 -mt-1" />
                  </div>
                )}

                {/* Coach Tiger cheering next to current active node */}
                {isCurrent && (
                  <div className="absolute left-[72px] sm:left-[84px] top-1/2 -translate-y-1/2 flex items-center gap-2 select-none pointer-events-none">
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-13 h-13 sm:w-16 sm:h-16 shrink-0 filter drop-shadow-sm"
                    >
                      <img 
                        src="/assets/mascot/playclean-tiger.png" 
                        alt="Coach Tiger" 
                        className="w-full h-full object-contain"
                      />
                    </motion.div>
                    <div className="hidden sm:block bg-white border border-[#e3d1b8] px-3 py-1.5 rounded-xl shadow-soft text-[11px] font-bold font-outfit text-pc-brown">
                      "You're here! Let's conquer it!"
                    </div>
                  </div>
                )}

                {/* Main 3D Node Button */}
                <motion.button
                  type="button"
                  whileHover={!isLocked ? { scale: 1.06 } : {}}
                  whileTap={!isLocked ? { scale: 0.94 } : {}}
                  onClick={() => handleNodeClick(node)}
                  disabled={isLocked}
                  className={clsx(
                    'w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center transition-all cursor-pointer relative',
                    isCompleted && 'bg-pc-orange text-white border-2 border-pc-orange-dark border-b-4 border-b-[#823306] shadow-sm',
                    isCurrent && 'bg-pc-orange text-white border-2 border-pc-orange-dark border-b-4 border-b-[#823306] ring-4 ring-pc-orange/30 shadow-md',
                    isLocked && 'bg-pc-cream/40 text-pc-brown-soft/40 border-2 border-[#e3d1b8] border-b-4 border-b-[#d5c0a3] cursor-not-allowed'
                  )}
                >
                  <Icon className={clsx(
                    'w-7 h-7',
                    isCompleted && 'stroke-[3]',
                    isCurrent && 'fill-white stroke-none',
                    isLocked && 'stroke-[2]'
                  )} />
                </motion.button>

                {/* Node Title & Reward Subtitle */}
                <div className="mt-2 text-center max-w-[140px]">
                  <div className={clsx(
                    'text-xs font-black font-outfit leading-tight',
                    isCompleted ? 'text-pc-brown' : isCurrent ? 'text-pc-orange-dark' : 'text-pc-brown-soft/60'
                  )}>
                    {node.title}
                  </div>
                  <div className="text-[10px] font-bold font-outfit text-pc-orange mt-0.5">
                    +{node.xp} XP
                  </div>
                </div>
              </div>

              {/* Connecting Path Track Line */}
              {!isLast && (
                <div className="w-2 h-10 my-1 bg-[#e3d1b8] rounded-full relative overflow-hidden">
                  <div className={clsx(
                    'w-full h-full rounded-full transition-all',
                    isCompleted ? 'bg-pc-orange' : 'bg-[#e3d1b8]'
                  )} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

    </div>
  );
}

export default VerticalGamePath;
