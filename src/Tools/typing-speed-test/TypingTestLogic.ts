"use client";

import React, {
  useCallback,
  useMemo,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export type DurationOptionSec = 30 | 60 | 120;

export interface TypingPassage {
  id: string;
  title: string;
  text: string;
}

export const TYPING_PASSAGES: TypingPassage[] = [
  {
    id: "p1",
    title: "Daily Focus",
    text: "Consistent practice every day builds steady speed and clear accuracy on every screen you use.",
  },
  {
    id: "p2",
    title: "Smart Habits",
    text: "Keep your rhythm smooth instead of rushing every word, because clean keystrokes save time and boost your final score.",
  },
  {
    id: "p3",
    title: "Team Workflow",
    text: "Clear notes, short updates, and calm focus help every project move forward without unnecessary confusion.",
  },
  {
    id: "p4",
    title: "Morning Routine",
    text: "Starting the morning with a simple plan makes difficult tasks feel lighter and keeps energy steady all day.",
  },
  {
    id: "p5",
    title: "Quick Learning",
    text: "Testing small ideas and learning from each mistake is one of the fastest ways to improve any practical skill.",
  },
  {
    id: "p6",
    title: "Clean Craft",
    text: "Precision comes from patience and awareness: watch each character carefully, maintain an even pace, and finish strong.",
  },
  {
    id: "p7",
    title: "Deep Work",
    text: "Distraction-free blocks of focused typing reward accuracy bonuses and sharpen your real-world speed across every device.",
  },
  {
    id: "p8",
    title: "Calm Pace",
    text: "Relax your shoulders and fingers so each tap feels effortless rather than tense or hurried.",
  },
  {
    id: "p9",
    title: "Sharp Eye",
    text: "Reading a few words ahead lets your hands flow naturally without stopping after every single letter.",
  },
  {
    id: "p10",
    title: "Steady Progress",
    text: "Small gains measured over weeks matter far more than a single lucky sprint with too many mistakes.",
  },
  {
    id: "p11",
    title: "Clear Thinking",
    text: "Simple tools work best when they stay out of your way and let you concentrate on the task in front of you.",
  },
  {
    id: "p12",
    title: "Quiet Confidence",
    text: "Trust your preparation and keep a steady tempo whenever you sit down to practice. Calm hands always beat frantic speed because rushing leads to careless mistakes that break your rhythm. Focus on each word as it appears, keep your posture relaxed, and let accuracy carry your score higher.",
  },
  {
    id: "p13",
    title: "Fresh Ideas",
    text: "Writing down your thoughts quickly helps turn rough concepts into clear plans you can act on today. When your fingers move smoothly across the keys without hesitation, ideas flow directly from your mind onto the screen. Regular practice removes friction and turns typing into an effortless daily habit.",
  },
  {
    id: "p14",
    title: "Smart Break",
    text: "Stepping away from the screen for five minutes refreshes your eyes and keeps your focus sharp during long work sessions. Returning with clear energy allows you to spot small typos early and maintain a clean pace. Good performance always comes from balancing focused effort with short moments of rest.",
  },
  {
    id: "p15",
    title: "Strong Foundation",
    text: "Mastering basic habits early makes advanced challenges feel much easier when the pressure rises. Keep your wrists level, look ahead at the upcoming words instead of staring at your fingers, and stay patient with difficult letter combinations. Over time, solid technique turns slow effort into natural speed.",
  },
  {
    id: "p16",
    title: "Clean Desk",
    text: "Removing clutter around your workspace frees up attention for the work that truly matters. A tidy desk, comfortable seating, and a distraction-free screen help your mind stay locked on the current sentence. Small improvements in your environment often produce immediate gains in both speed and accuracy.",
  },
  {
    id: "p17",
    title: "Even Rhythm",
    text: "Treat every sentence like a smooth walk rather than a desperate sprint so your accuracy stays high from start to finish. Sudden bursts of speed usually end with awkward pauses while you fix errors. Maintaining an even, predictable cadence keeps your momentum alive through the entire countdown.",
  },
  {
    id: "p18",
    title: "Better Feedback",
    text: "Honest review after each round shows exactly which keys slow you down and where you can improve next. Pay attention to recurring mistakes, whether they happen on punctuation, capital letters, or long words. Fixing one weak pattern at a time steadily raises your overall words per minute.",
  },
  {
    id: "p19",
    title: "Digital Craft",
    text: "Thoughtful design and reliable logic work together to create tools that feel fast, clear, and natural to use. Every detail from readable typography to instant visual feedback helps you stay immersed in the task. Great software stays out of the way so your skill takes center stage.",
  },
  {
    id: "p20",
    title: "Active Listening",
    text: "Paying close attention to small details prevents minor errors before they grow into bigger problems later in the day. Whether you are writing code, drafting a message, or taking notes, precision saves valuable time. Careful habits built during practice carry straight into your real projects.",
  },
  {
    id: "p21",
    title: "Evening Review",
    text: "Looking back at what went well today builds momentum and sets a clear direction for tomorrow morning. Tracking your progress over multiple sessions reveals steady growth even on days that feel slow. Celebrate clean runs, learn from tough passages, and keep showing up with patience.",
  },
  {
    id: "p22",
    title: "Focused Sprint",
    text: "Short bursts of full concentration often accomplish more than hours of distracted multitasking across dozens of open tabs. Close unnecessary notifications, take a deep breath, and commit completely to the passage in front of you. Deep attention turns every second on the clock into meaningful progress.",
  },
  {
    id: "p23",
    title: "Light Touch",
    text: "Pressing keys gently reduces finger fatigue and helps you maintain consistent speed over longer tests. Heavy striking wastes energy and slows down transitions between neighboring letters. Keep your movements compact and relaxed so your hands stay comfortable from the first word to the last.",
  },
  {
    id: "p24",
    title: "Problem Solver",
    text: "Breaking a complex goal into small, clear steps makes progress visible right from the first minute. Instead of worrying about the entire paragraph at once, concentrate on finishing the current phrase cleanly. One accurate line after another quickly adds up to an impressive final score.",
  },
  {
    id: "p25",
    title: "Open Curiosity",
    text: "Asking better questions leads to smarter solutions and keeps everyday learning enjoyable over the long run. Every new passage is a fresh chance to test your rhythm, sharpen your reflexes, and build confidence. Stay curious about how small adjustments in pace affect your accuracy.",
  },
  {
    id: "p26",
    title: "Steady Breath",
    text: "A calm breath before starting helps your mind settle and keeps your first few words completely error-free. Many people lose points in the opening seconds simply because they start too fast. Ease into the text smoothly, find your natural groove, and accelerate only when your fingers feel warm.",
  },
  {
    id: "p27",
    title: "Reliable Habits",
    text: "Showing up for ten focused minutes every day creates results that occasional cramming can never match. Consistency trains muscle memory so your fingers find common words automatically without conscious effort. Trust the daily routine and let small improvements compound week after week.",
  },
  {
    id: "p28",
    title: "Clear Priorities",
    text: "Finishing your most important task first gives the rest of the day a calm and productive flow. When you know exactly what deserves your attention, you waste less energy switching between half-finished ideas. Clarity of purpose makes every action sharper and more effective.",
  },
  {
    id: "p29",
    title: "Smooth Flow",
    text: "Let one word glide into the next without hesitation, trusting your muscle memory to find each letter on time. Reading slightly ahead of your cursor prepares your fingers for upcoming spaces and punctuation. When rhythm and focus align, typing feels almost like effortless conversation.",
  },
  {
    id: "p30",
    title: "Final Stretch",
    text: "Stay locked in until the very last character on the screen, because strong finishes turn good runs into personal records. Even if you make a mistake midway through, recover quickly and keep moving forward with calm precision. Every completed test makes your hands faster and more reliable.",
  },
  {
    id: "p31",
    title: "Paradoxical Pace",
    text: "A paradoxical truth of high-speed typing is that frantic haste often sabotages momentum through avoidable typos and hesitation. Meticulous attention to subtle finger transitions builds sustainable fluency without exhausting your wrists. When you preserve scrupulous accuracy during demanding stretches, your genuine speed compounds naturally over every subsequent round.",
  },
  {
    id: "p32",
    title: "Tenacious Grit",
    text: "Tenacious perseverance separates fleeting enthusiasm from enduring mastery whenever unfamiliar letter clusters slow you down. Confronting awkward bigrams and punctuation marks deliberately prevents bad habits from becoming permanent. Stay composed through every tricky phrase, absorb each correction calmly, and push your consistency past previous limits.",
  },
  {
    id: "p33",
    title: "Ubiquitous Screens",
    text: "Ubiquitous digital interfaces surround modern work, making crisp keyboard and touch precision an indispensable everyday advantage. Unprecedented volumes of text are drafted, edited, and shared across devices under tight deadlines. Developing agile control turns routine communication into a fast, frictionless experience rather than a tedious chore.",
  },
  {
    id: "p34",
    title: "Meticulous Craft",
    text: "Meticulous execution demands that you notice tiny shifts in rhythm before an entire paragraph loses its balance. Fastidious typists rarely leave sloppy characters behind because immediate awareness keeps each word crisp. Treat every sentence as a deliberate exercise in control, clarity, and unbroken composure.",
  },
  {
    id: "p35",
    title: "Equivocal Signals",
    text: "Equivocal movement in your hands—drifting slightly off home keys or tensing your shoulders—creates subtle friction you feel immediately. Listen to those early physical cues and reset your posture before fatigue sets in. Clean alignment keeps your strikes economical, accurate, and surprisingly fast even under pressure.",
  },
  {
    id: "p36",
    title: "Synergistic Focus",
    text: "Synergistic habits combine visual anticipation, relaxed muscle memory, and steady breathing into one cohesive flow. Instead of reacting letter by letter at the last millisecond, let your eyes scan slightly ahead. That quiet coordination elevates both your words per minute and your final point total.",
  },
  {
    id: "p37",
    title: "Ephemeral Hurdles",
    text: "Ephemeral slumps happen to every typist when a difficult word interrupts an otherwise smooth streak. Do not let a single missed key trigger panic or reckless over-correction on the next line. Recover cleanly, lock back onto the rhythm, and let your overall accuracy carry you forward.",
  },
  {
    id: "p38",
    title: "Quintessential Practice",
    text: "Quintessential training focuses on repeatable mechanics rather than chasing lucky bursts of erratic speed. Deliberate repetition on challenging sequences rewires hesitation into automatic precision over time. Keep your standards high on every line so your baseline performance rises steadily.",
  },
  {
    id: "p39",
    title: "Pragmatic Adjustments",
    text: "Pragmatic adjustments—such as slowing down slightly on dense vocabulary—often yield higher net scores than blind acceleration. Reckless speed inflates error counts and costs valuable points when accuracy slips below target thresholds. Smart pacing adapts to the difficulty of each passage without sacrificing momentum.",
  },
  {
    id: "p40",
    title: "Cognitive Conundrum",
    text: "A common cognitive conundrum during timed drills is trying to think about speed while simultaneously reading complex text. Dividing your attention too thinly blurs character recognition and invites unnecessary slips. Let practice normalize the mechanics first so your mind stays calm and decisive.",
  },
  {
    id: "p41",
    title: "Expeditious Precision",
    text: "Expeditious typing is not about slamming keys harder; it is about eliminating wasted motion between every strike. Crisp release after each keystroke keeps fingers poised for the next character without awkward drag. Precision and speed reinforce one another when your technique stays disciplined.",
  },
  {
    id: "p42",
    title: "Sagacious Pacing",
    text: "Sagacious pacing recognizes when to hold a steady cruise and when to press smoothly through familiar phrases. Pushing too hard on unfamiliar combinations invites stumbles that erase seconds of careful progress. Balanced judgment turns tough passages into reliable opportunities to earn strong points.",
  },
  {
    id: "p43",
    title: "Resilient Rhythm",
    text: "Resilient rhythm survives sudden shifts in word length, capitalization, and punctuation without losing composure. Rather than freezing after a mistake, keep your cadence moving and correct with purpose. Long-term resilience comes from practicing through discomfort rather than quitting when a line feels tough.",
  },
  {
    id: "p44",
    title: "Juxtaposition Test",
    text: "The juxtaposition of short common words next to dense, multi-syllable terms tests how smoothly your hands adapt. Shifting gears cleanly between effortless vocabulary and demanding words separates casual typing from sharp control. Stay alert to those transitions so your pace never feels jagged.",
  },
  {
    id: "p45",
    title: "Ameliorate Errors",
    text: "Ameliorate recurring errors by slowing down just enough to inspect the exact letters where you stumble. Rushing blindly over the same mistake only reinforces the wrong pattern in your muscle memory. Patient correction now prevents frustrating bottlenecks during longer timed sessions.",
  },
  {
    id: "p46",
    title: "Idiosyncratic Habits",
    text: "Every typist develops idiosyncratic habits—such as favoring one finger or over-correcting minor slips—that shape their speed. Identifying those quirks honestly is the first step toward refining your technique. Small, targeted tweaks can unlock smoother flow across every device.",
  },
  {
    id: "p47",
    title: "Unwavering Composure",
    text: "Unwavering composure matters most in the final seconds when the timer winds down and fatigue starts creeping in. Keep your breathing even, resist the urge to mash keys in a panic, and finish every word cleanly. Calm control at the end often decides your highest score.",
  },
  {
    id: "p48",
    title: "Substantial Gains",
    text: "Substantial gains rarely arrive overnight; they accumulate quietly through disciplined sessions and honest self-review. Each completed passage adds another layer of familiarity with tricky letter pairs and spacing. Stay consistent across rounds and watch your confidence grow alongside your speed.",
  },
  {
    id: "p49",
    title: "Articulate Execution",
    text: "Articulate execution means every keystroke lands with intent, clarity, and minimal wasted effort across the entire prompt. When your eyes, mind, and fingers move in sync, even lengthy passages feel manageable. Treat each test as a focused craft session rather than a stressful race.",
  },
  {
    id: "p50",
    title: "Culminating Mastery",
    text: "Culminating mastery brings together patience, sharp perception, and steady endurance under real-time pressure. Complex vocabulary and longer timers stop feeling intimidating once your rhythm becomes second nature. Keep practicing with purpose and turn every round into sharper command of your keyboard.",
  },
];

export interface UseTypingTestOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

export function useTypingTest(
  optionsOrBackHref: UseTypingTestOptions | string = "/categories/utility-tools"
) {
  const options: UseTypingTestOptions =
    typeof optionsOrBackHref === "string"
      ? { backHref: optionsOrBackHref }
      : optionsOrBackHref;

  const backHref = options.backHref ?? "/categories/productivity";
  const propIsPro = options.isPro ?? false;
  const router = useRouter();
  const isPro = propIsPro;

  
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );


  const queueRef = useRef<string[]>(
    TYPING_PASSAGES.slice(1).map((p) => p.id)
  );

  const [activePassageId, setActivePassageId] = useState<string>(
    TYPING_PASSAGES[0].id
  );
  const [durationSec, setDurationSec] = useState<DurationOptionSec>(30);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [typedText, setTypedText] = useState<string>("");
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const activePassage = useMemo(
    () =>
      TYPING_PASSAGES.find((p) => p.id === activePassageId) ?? TYPING_PASSAGES[0],
    [activePassageId]
  );

  const effectiveDurationSec: DurationOptionSec = isPro ? durationSec : 30;

  useEffect(() => {
    if (!isRunning || isFinished) return;

    const timer = window.setInterval(() => {
      setElapsedSec((prevElapsed) => prevElapsed + 1);
      setTimeLeft((prevLeft) => {
        if (prevLeft <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          setIsFinished(true);
          return 0;
        }
        return prevLeft - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isFinished, isRunning]);

  const summary = useMemo(() => {
    const target = activePassage.text;
    let correctChars = 0;
    let errors = 0;

    for (let i = 0; i < typedText.length; i++) {
      if (i < target.length && typedText[i] === target[i]) {
        correctChars++;
      } else {
        errors++;
      }
    }

    const totalTyped = typedText.length;
    const effectiveSeconds = Math.max(1, elapsedSec);
    const minutes = effectiveSeconds / 60;

    const wpm =
      totalTyped === 0 ? 0 : Math.max(0, Math.round(correctChars / 5 / minutes));

    const accuracy =
      totalTyped === 0
        ? 0
        : Math.max(0, Math.round((correctChars / totalTyped) * 100));

    const points = Math.max(
      0,
      correctChars * 10 + wpm * 15 + (accuracy >= 90 ? 120 : 0) - errors * 8
    );

    return {
      wpm,
      accuracy,
      points,
      errors,
      timeSpentSec: isFinished
        ? Math.min(durationSec, effectiveSeconds)
        : elapsedSec,
    };
  }, [activePassage.text, durationSec, elapsedSec, isFinished, typedText]);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const startFreshTest = useCallback(
    (nextDuration: DurationOptionSec, nextPassageId: string) => {
      setActivePassageId(nextPassageId);
      setDurationSec(nextDuration);
      setTimeLeft(nextDuration);
      setElapsedSec(0);
      setIsRunning(false);
      setIsFinished(false);
      setTypedText("");
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    },
    []
  );

  const handleSelectDuration = useCallback(
    (sec: DurationOptionSec) => {
      const isProTimer = sec === 60 || sec === 120;
      if (isProTimer && !isPro) {
        if (options.onUpgradeClick) {
          options.onUpgradeClick();
          return;
        }
        setPaidModalOpen(true);
        return;
      }

      startFreshTest(sec, activePassage.id);
    },
    [activePassage.id, isPro, options, startFreshTest]
  );

  const handleNewTest = useCallback(() => {
    const allIds = TYPING_PASSAGES.map((p) => p.id);
    let nextQueue = queueRef.current.filter(
      (id) => allIds.includes(id) && id !== activePassage.id
    );

    if (nextQueue.length === 0) {
      nextQueue = allIds.filter((id) => id !== activePassage.id);
    }

    const nextId = nextQueue[0] ?? activePassage.id;
    queueRef.current = nextQueue.slice(1);

    startFreshTest(durationSec, nextId);
  }, [activePassage.id, durationSec, startFreshTest]);

  const handleTypingChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (isFinished) return;

      const maxLen = activePassage.text.length;
      const nextValue = e.target.value.slice(0, maxLen);

      if (!isRunning && nextValue.length > 0 && timeLeft > 0) {
        setIsRunning(true);
      }

      setTypedText(nextValue);

      if (nextValue.length >= maxLen && maxLen > 0) {
        setIsRunning(false);
        setIsFinished(true);
      }
    },
    [activePassage.text.length, isFinished, isRunning, timeLeft]
  );

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    activePassage,
    durationSec,
    timeLeft,
    isRunning,
    isFinished,
    typedText,
    summary,
    isPro,
    paidModalOpen,
    inputRef,
    handleBackClick,
    handleSelectDuration,
    handleNewTest,
    handleTypingChange,
    goToMembership,
    closePaidModal,
  };
}