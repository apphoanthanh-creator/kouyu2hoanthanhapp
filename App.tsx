import React, { useState, useCallback, useRef, useEffect } from 'react';
import { LESSONS, SUB_LESSONS, VOCABULARY_DATA } from './constants';
import type { Lesson, VocabularyWord } from './types';

// Make TypeScript aware of the HanziWriter library loaded from the CDN
declare const HanziWriter: any;

// --- Authentication Data ---
interface UserRule {
  username: string;
  password: string;
  isValid: (year: number, month: number) => boolean;
}

const USERS: UserRule[] = [
  { username: 'admin', password: '9916', isValid: () => true },
  
  // Nhóm lk: năm lẻ lẻ, năm chẵn phụ
  { username: 'cxon', password: 'lk201', isValid: (y, m) => y % 2 !== 0 && [1, 2, 3, 4, 5, 6].includes(m) },
  { username: 'xoab', password: 'lk202', isValid: (y, m) => y % 2 !== 0 && [2, 3, 4, 5, 6, 7].includes(m) },
  { username: 'rong', password: 'lk203', isValid: (y, m) => y % 2 !== 0 && [3, 4, 5, 6, 7, 8].includes(m) },
  { username: 'xbud', password: 'lk204', isValid: (y, m) => y % 2 !== 0 && [4, 5, 6, 7, 8, 9].includes(m) },
  { username: 'rvum', password: 'lk205', isValid: (y, m) => y % 2 !== 0 && [5, 6, 7, 8, 9, 10].includes(m) },
  { username: 'rxum', password: 'lk206', isValid: (y, m) => y % 2 !== 0 && [6, 7, 8, 9, 10, 11].includes(m) },
  { username: 'znem', password: 'lk207', isValid: (y, m) => y % 2 !== 0 && [7, 8, 9, 10, 11, 12].includes(m) },
  { username: 'eues', password: 'lk208', isValid: (y, m) => (y % 2 !== 0 && [8, 9, 10, 11, 12].includes(m)) || (y % 2 === 0 && m === 1) },
  { username: 'ynom', password: 'lk209', isValid: (y, m) => (y % 2 !== 0 && [9, 10, 11, 12].includes(m)) || (y % 2 === 0 && [1, 2].includes(m)) },
  { username: 'ryun', password: 'lk210', isValid: (y, m) => (y % 2 !== 0 && [10, 11, 12].includes(m)) || (y % 2 === 0 && [1, 2, 3].includes(m)) },
  { username: 'dvon', password: 'lk211', isValid: (y, m) => (y % 2 !== 0 && [11, 12].includes(m)) || (y % 2 === 0 && [1, 2, 3, 4].includes(m)) },
  { username: 'anog', password: 'lk212', isValid: (y, m) => (y % 2 !== 0 && m === 12) || (y % 2 === 0 && [1, 2, 3, 4, 5].includes(m)) },

  // Nhóm ck: năm chẵn chẵn, năm lẻ phụ
  { username: 'ncuh', password: 'ck201', isValid: (y, m) => y % 2 === 0 && [1, 2, 3, 4, 5, 6].includes(m) },
  { username: 'rdok', password: 'ck202', isValid: (y, m) => y % 2 === 0 && [2, 3, 4, 5, 6, 7].includes(m) },
  { username: 'raun', password: 'ck203', isValid: (y, m) => y % 2 === 0 && [3, 4, 5, 6, 7, 8].includes(m) },
  { username: 'acad', password: 'ck204', isValid: (y, m) => y % 2 === 0 && [4, 5, 6, 7, 8, 9].includes(m) },
  { username: 'exog', password: 'ck205', isValid: (y, m) => y % 2 === 0 && [5, 6, 7, 8, 9, 10].includes(m) },
  { username: 'ceap', password: 'ck206', isValid: (y, m) => y % 2 === 0 && [6, 7, 8, 9, 10, 11].includes(m) },
  { username: 'denb', password: 'ck207', isValid: (y, m) => y % 2 === 0 && [7, 8, 9, 10, 11, 12].includes(m) },
  { username: 'rxon', password: 'ck208', isValid: (y, m) => (y % 2 === 0 && [8, 9, 10, 11, 12].includes(m)) || (y % 2 !== 0 && m === 1) },
  { username: 'cuun', password: 'ck209', isValid: (y, m) => (y % 2 === 0 && [9, 10, 11, 12].includes(m)) || (y % 2 !== 0 && [1, 2].includes(m)) },
  { username: 'dxau', password: 'ck210', isValid: (y, m) => (y % 2 === 0 && [10, 11, 12].includes(m)) || (y % 2 !== 0 && [1, 2, 3].includes(m)) },
  { username: 'ggeu', password: 'ck211', isValid: (y, m) => (y % 2 === 0 && [11, 12].includes(m)) || (y % 2 !== 0 && [1, 2, 3, 4].includes(m)) },
  { username: 'dgun', password: 'ck212', isValid: (y, m) => (y % 2 === 0 && m === 12) || (y % 2 !== 0 && [1, 2, 3, 4, 5].includes(m)) },
];

// --- UI Components ---

interface LessonButtonProps {
  lesson: Lesson;
  onClick: (id: number) => void;
  isActive: boolean;
}

const LessonButton: React.FC<LessonButtonProps> = ({ lesson, onClick, isActive }) => {
  const activeClasses = isActive 
    ? 'bg-orange-600 ring-1 ring-offset-1 ring-orange-400 ring-offset-gray-100 scale-105' 
    : 'bg-orange-500 hover:bg-orange-600 transform hover:scale-105';

  return (
    <button
      onClick={() => onClick(lesson.id)}
      className={`
        flex-shrink-0 h-6 sm:h-8 px-2 rounded-full flex items-center justify-center 
        font-bold text-[10px] sm:text-xs text-white shadow transition-all duration-300 ease-in-out
        focus:outline-none focus:ring-1 focus:ring-orange-400 focus:ring-opacity-75 whitespace-nowrap
        ${activeClasses}
      `}
      aria-pressed={isActive}
    >
      {`Bài ${lesson.id + 15}`}
    </button>
  );
};

interface SubLessonButtonProps {
  label: string;
  onClick: (label: string) => void;
  isActive: boolean;
}

const SubLessonButton: React.FC<SubLessonButtonProps> = ({ label, onClick, isActive }) => {
    const activeClasses = isActive
    ? 'bg-green-600 ring-1 ring-offset-1 ring-green-400 ring-offset-gray-100'
    : 'bg-green-500 hover:bg-green-600';

  return (
    <button
      onClick={() => onClick(label)}
      className={`
        flex-shrink-0 px-2 py-0.5 sm:px-3 sm:py-1 rounded font-semibold text-white shadow-sm transition-all 
        text-[10px] sm:text-xs
        duration-300 ease-in-out transform hover:-translate-y-0.5
        focus:outline-none focus:ring-1 focus:ring-green-400 focus:ring-opacity-75
        ${activeClasses}
      `}
      aria-pressed={isActive}
    >
      {label}
    </button>
  );
};

interface HanziWriterModalProps {
  char: string | null;
  onClose: () => void;
}

const HanziWriterModal: React.FC<HanziWriterModalProps> = ({ char, onClose }) => {
  const writerRef = useRef<any>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (char && targetRef.current) {
      targetRef.current.innerHTML = ''; 
      writerRef.current = HanziWriter.create(targetRef.current, char, {
        width: 250,
        height: 250,
        padding: 5,
        showOutline: true,
        strokeAnimationSpeed: 1.2,
        delayBetweenStrokes: 150,
        strokeColor: '#f97316',
        radicalColor: '#38bdf8',
      });
      writerRef.current.animateCharacter();
    }
  }, [char]);

  if (!char) return null;

  const handleAnimate = () => writerRef.current?.animateCharacter();
  const handleQuiz = () => writerRef.current?.quiz();

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in-fast"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col items-center gap-6 border-2 border-orange-400 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div ref={targetRef} className="bg-white rounded-lg"></div>
        <div className="flex gap-4">
           <button onClick={handleAnimate} className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">Tập viết lại</button>
           <button onClick={handleQuiz} className="px-6 py-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-lg transition-colors">Luyện tập</button>
        </div>
        <button 
          onClick={onClose} 
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-800 transition-colors"
          aria-label="Đóng"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
    </div>
  );
};


interface VocabularyListProps {
  words: VocabularyWord[];
  onCharClick: (char: string) => void;
}

const VocabularyList: React.FC<VocabularyListProps> = ({ words, onCharClick }) => {
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [revealedWordId, setRevealedWordId] = useState<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);

  const handlePlaySound = useCallback((text: string) => {
    if (!window.speechSynthesis) {
      alert('Trình duyệt của bạn không hỗ trợ phát âm thanh.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }, []);

  const isHanzi = (char: string) => /[\u4e00-\u9fff]/.test(char);
  
  const handleRevealWord = useCallback((word: VocabularyWord) => {
    if (!isPracticeMode) return;

    if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
    }

    setRevealedWordId(word.id);
    handlePlaySound(word.char);

    revealTimerRef.current = window.setTimeout(() => {
        setRevealedWordId(null);
    }, 5000);
  }, [isPracticeMode, handlePlaySound]);

  useEffect(() => {
    // Reset practice mode when words change
    setIsPracticeMode(false);
    setRevealedWordId(null);
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
    }
    return () => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
      }
    };
  }, [words]);


  return (
     <div className="w-full text-left flex flex-col flex-grow relative pt-0 overflow-hidden">
      <div className="absolute top-0 right-0 z-20">
        <button
          onClick={() => setIsPracticeMode(prev => !prev)}
          className="px-4 py-1 bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold rounded-bl-xl shadow-md transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75"
          aria-live="polite"
        >
          {isPracticeMode ? 'Hiện' : 'Ẩn'}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-x-4 px-4 py-2 font-bold text-orange-500 border-b-2 border-orange-300 flex-shrink-0 mt-8">
        <span className={`${isPracticeMode ? 'opacity-0' : 'opacity-100'} transition-opacity`}>Chữ Hán</span>
        <span className={`${isPracticeMode ? 'opacity-0' : 'opacity-100'} transition-opacity`}>Pinyin</span>
        <span>Nghĩa</span>
      </div>
      <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 -mr-2">
        {words.map((word) => {
          const isRevealed = revealedWordId === word.id;
          const isHidden = isPracticeMode && !isRevealed;

          return (
            <div
              key={word.id}
              onClick={() => !isPracticeMode && handlePlaySound(word.char)}
              className="grid grid-cols-3 gap-x-4 items-center px-4 py-3 border-b border-gray-200 hover:bg-orange-50 transition-colors duration-200 rounded-md"
              role={!isPracticeMode ? "button" : undefined}
              tabIndex={!isPracticeMode ? 0 : -1}
              aria-label={!isPracticeMode ? `Phát âm và xem chi tiết từ ${word.char}` : undefined}
            >
              <div className={`flex flex-wrap transition-opacity duration-300 ${isHidden ? 'opacity-0' : 'opacity-100'}`}>
                {word.char.split('').map((char, index) => {
                  const canAnimate = isHanzi(char);
                  return (
                    <span
                      key={index}
                      onClick={(e) => {
                        if (canAnimate) {
                          e.stopPropagation();
                          onCharClick(char);
                        }
                      }}
                      className={`font-semibold text-lg text-gray-800 ${canAnimate ? 'cursor-pointer hover:text-orange-500 transition-colors' : 'cursor-default'}`}
                      role={canAnimate ? "button" : undefined}
                      tabIndex={canAnimate ? 0 : -1}
                      aria-label={canAnimate ? `Tập viết chữ ${char}` : undefined}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
              <span className={`text-gray-500 transition-opacity duration-300 ${isHidden ? 'opacity-0' : 'opacity-100'}`}>{word.pinyin}</span>
              <span 
                className={`text-gray-700 ${isPracticeMode ? 'cursor-pointer' : ''}`}
                onClick={() => handleRevealWord(word)}
                role={isPracticeMode ? "button" : undefined}
                tabIndex={isPracticeMode ? 0 : -1}
                aria-label={isPracticeMode ? `Hiển thị chữ Hán và pinyin cho "${word.vi}"` : undefined}
              >
                {word.vi}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface TypingExerciseProps {
  words: VocabularyWord[];
  type: 'Gõ từ mới' | 'Gõ bài khóa';
}

const TypingExercise: React.FC<TypingExerciseProps> = ({ words, type }) => {
  const [shuffledWords, setShuffledWords] = useState<VocabularyWord[]>([]);
  const [userInputs, setUserInputs] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);

  const shuffleAndReset = useCallback(() => {
    const shuffled = [...words].sort(() => Math.random() - 0.5);
    setShuffledWords(shuffled);
    setUserInputs({});
    setScore(0);
  }, [words]);

  useEffect(() => {
    shuffleAndReset();
  }, [shuffleAndReset]);

  useEffect(() => {
    let currentScore = 0;
    shuffledWords.forEach(word => {
      const input = userInputs[word.id];
      if (input === undefined || input === '') {
        // Untouched, 0 points
      } else if (input === word.char) {
        currentScore += 1; // Correct, +1
      } else {
        currentScore -= 1; // Incorrect, -1
      }
    });
    setScore(currentScore);
  }, [userInputs, shuffledWords]);

  const handleInputChange = (wordId: number, value: string) => {
    setUserInputs(prev => ({ ...prev, [wordId]: value.trim() }));
  };

  const getInputClassName = (word: VocabularyWord, inputValue: string | undefined) => {
    if (!inputValue || inputValue === '') {
      return 'border-gray-300 focus:border-orange-500 focus:ring-orange-500';
    }
    if (inputValue === word.char) {
      return 'border-green-500 bg-green-50 text-green-700 ring-2 ring-green-500';
    }
    return 'border-red-500 bg-red-50 text-red-700 ring-2 ring-red-500';
  };

  const isHanziPrompt = type === 'Gõ bài khóa';

  return (
    <div className="w-full text-left flex flex-col flex-grow overflow-hidden">
      <div className="text-center mb-4 flex-shrink-0">
        <p className="text-lg font-bold text-gray-700">
          Điểm: <span className={`transition-colors duration-300 ${score > 0 ? 'text-green-600' : score < 0 ? 'text-red-600' : 'text-sky-600'}`}>{score}</span>
        </p>
      </div>

      <div className="flex-grow overflow-y-auto space-y-6 custom-scrollbar pr-3 -mr-3">
        {shuffledWords.map((word) => (
          <div key={word.id} className="grid grid-cols-1 gap-2">
            <label 
              htmlFor={`word-${word.id}`} 
              className={`
                ${isHanziPrompt 
                  ? 'text-center text-base font-semibold text-sky-700' 
                  : 'text-left text-lg text-gray-600'}
              `}
            >
              {isHanziPrompt ? word.char : word.vi}
            </label>
            <input
              id={`word-${word.id}`}
              type="text"
              value={userInputs[word.id] || ''}
              onChange={(e) => handleInputChange(word.id, e.target.value)}
              className={`
                w-full p-3 bg-white border-2 rounded-lg text-gray-800 text-xl
                transition-all duration-300 focus:outline-none focus:ring-2
                ${isHanziPrompt ? 'text-center' : ''}
                ${getInputClassName(word, userInputs[word.id])}
              `}
              autoComplete="off"
              aria-label={`Nhập chữ Hán cho "${isHanziPrompt ? word.char : word.vi}"`}
            />
          </div>
        ))}
      </div>
      <div className="mt-6 text-center flex-shrink-0">
        <button
          onClick={shuffleAndReset}
          className="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg shadow transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75"
        >
          Làm lại
        </button>
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  const [selectedLessonId, setSelectedLessonId] = useState<number>(LESSONS[0].id);
  const [selectedSubLesson, setSelectedSubLesson] = useState<string>(SUB_LESSONS[0]);
  const [selectedCharForWriter, setSelectedCharForWriter] = useState<string | null>(null);

  const selectedLesson = LESSONS.find(l => l.id === selectedLessonId);
  const lessonName = selectedLesson ? selectedLesson.name : '';
  const vocabularyForLesson = VOCABULARY_DATA[lessonName] || {};
  const wordsForSubLesson = vocabularyForLesson[selectedSubLesson] || [];

  // --- Fullscreen Logic ---
  useEffect(() => {
    const enforceFullscreen = () => {
      const doc = document as any;
      const elem = document.documentElement as any;

      // Check if already in fullscreen
      if (
        !doc.fullscreenElement &&
        !doc.mozFullScreenElement &&
        !doc.webkitFullscreenElement &&
        !doc.msFullscreenElement
      ) {
        if (elem.requestFullscreen) {
          elem.requestFullscreen().catch(() => {
            // Silent fail is expected if no user interaction yet
          });
        } else if (elem.msRequestFullscreen) {
          elem.msRequestFullscreen();
        } else if (elem.mozRequestFullScreen) {
          elem.mozRequestFullScreen();
        } else if (elem.webkitRequestFullscreen) {
          elem.webkitRequestFullscreen(elem.ALLOW_KEYBOARD_INPUT);
        }
      }
    };

    // Attach listeners to enforce fullscreen on any interaction
    const handleInteraction = () => {
      enforceFullscreen();
    };

    // Listen to various events to catch the first user gesture
    window.addEventListener('click', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    window.addEventListener('keydown', handleInteraction);

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  // Check authentication on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        const foundUser = USERS.find(u => u.username === user.username);
        if (foundUser) {
          const now = new Date();
          const currentYear = now.getFullYear();
          const currentMonth = now.getMonth() + 1;
          if (foundUser.isValid(currentYear, currentMonth)) {
            setIsAuthenticated(true);
          } else {
            localStorage.removeItem('currentUser');
          }
        } else {
          localStorage.removeItem('currentUser');
        }
      } catch (error) {
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = USERS.find(u => u.username === username && u.password === password);

    if (user) {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      
      if (user.isValid(currentYear, currentMonth)) {
        setIsAuthenticated(true);
        setLoginError('');
        localStorage.setItem('currentUser', JSON.stringify({ username: user.username }));
      } else {
        setLoginError('Tài khoản hết bạn');
      }
    } else {
      setLoginError('Tên đăng nhập hoặc mật khẩu không đúng.');
    }
  };

  const handleLessonSelect = (id: number) => {
    setSelectedLessonId(id);
    setSelectedSubLesson(SUB_LESSONS[0]);
  };

  const handleSubLessonSelect = (label: string) => {
    setSelectedSubLesson(label);
  }

  const renderContent = () => {
    if (!selectedLesson) {
      return <p className="text-gray-500">Vui lòng chọn một bài học để bắt đầu.</p>;
    }

    if (selectedSubLesson === 'Giao tiếp') {
      const lessonNumber = selectedLessonId + 15;
      const url = `https://tiengtrungbachai.online/trung1/gtb${lessonNumber}/gtb${lessonNumber}.html`;
      return (
        <iframe
          src={url}
          className="w-full h-full border-0"
          title={`Bài ${lessonNumber} - Giao tiếp`}
        />
      );
    }

    if (selectedSubLesson === 'Gõ từ mới') {
      const lessonNumber = selectedLessonId + 15;
      const url = `https://tiengtrungbachai.online/TrungHanyukouyu/kouyu2/kouyu2gotuvung${lessonNumber}.html`;
      return (
        <iframe
          src={url}
          className="w-full h-full border-0"
          title={`Bài ${lessonNumber} - Gõ từ mới`}
        />
      );
    }

    if (selectedSubLesson === 'Gõ bài khóa') {
      const lessonNumber = selectedLessonId + 15;
      const url = `https://tiengtrungbachai.online/TrungHanyukouyu/kouyu2/kouyu2gobaikhoa${lessonNumber}.html`;
      return (
        <iframe
          src={url}
          className="w-full h-full border-0"
          title={`Bài ${lessonNumber} - Gõ bài khóa`}
        />
      );
    }

    if (!wordsForSubLesson || wordsForSubLesson.length === 0) {
       return <p className="text-gray-500">Không có dữ liệu cho phần học này.</p>;
    }

    switch (selectedSubLesson) {
      case 'Từ mới':
        return <VocabularyList words={wordsForSubLesson} onCharClick={setSelectedCharForWriter} />;
      case 'Gõ từ mới':
      case 'Gõ bài khóa':
        return <TypingExercise words={wordsForSubLesson} type={selectedSubLesson as any} />;
      default:
        return <p className="text-gray-500">Vui lòng chọn một phần học.</p>;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border-t-4 border-orange-500">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Đăng Nhập</h2>
          
          {loginError && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm">
              {loginError}
            </div>
          )}

          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Tên đăng nhập</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="Nhập tên đăng nhập"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="Nhập mật khẩu"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 rounded-lg transition-colors shadow-md"
          >
            Đăng nhập
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-orange-50 overflow-hidden font-sans">
      {/* Header / Lesson Selector */}
      <div className="bg-white shadow-md z-10">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
           <h1 className="text-xl font-extrabold text-orange-600 tracking-tight">Học Tiếng Trung</h1>
           <button 
             onClick={() => {
               localStorage.removeItem('currentUser');
               setIsAuthenticated(false);
               setUsername('');
               setPassword('');
             }}
             className="text-sm text-gray-500 hover:text-red-500 font-semibold"
           >
             Đăng xuất
           </button>
        </div>

        {/* Lessons Horizontal Scroll */}
        <div className="overflow-x-auto custom-scrollbar">
            <div className="flex gap-2 p-2 min-w-max">
                {LESSONS.map((lesson) => (
                    <LessonButton
                        key={lesson.id}
                        lesson={lesson}
                        isActive={selectedLessonId === lesson.id}
                        onClick={handleLessonSelect}
                    />
                ))}
            </div>
        </div>

        {/* Sub-lessons */}
        <div className="px-2 pb-2 pt-1 flex gap-1 flex-wrap justify-center border-b border-dashed border-gray-200 bg-orange-50/50">
            {SUB_LESSONS.map((sub) => (
                <SubLessonButton
                    key={sub}
                    label={sub}
                    isActive={selectedSubLesson === sub}
                    onClick={handleSubLessonSelect}
                />
            ))}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col items-center justify-start p-2 sm:p-4 overflow-hidden relative w-full max-w-5xl mx-auto">
        <div className="w-full h-full bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden border border-gray-100">
             {renderContent()}
        </div>
      </main>
      
      {/* Hanzi Writer Modal */}
      <HanziWriterModal 
        char={selectedCharForWriter} 
        onClose={() => setSelectedCharForWriter(null)} 
      />
    </div>
  );
};

export default App;