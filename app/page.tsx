"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type Operation = "add" | "subtract";
type Language = "ta" | "en";
type AnswerFeedback = "correct" | "incorrect" | "empty" | "invalid" | null;

const CALCULATOR_UNLOCK_ATTEMPTS = 3;

const moneyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const practiceProblems = [
  {
    operation: "add",
    amountPaise: 1500,
    answerPaise: 2500,
    story: {
      ta: "ஒரு பென்சில் ₹15. ஒரு ரப்பர் ₹10. இரண்டும் சேர்த்து எவ்வளவு?",
      en: "A pencil costs ₹15. An eraser costs ₹10. What is the total cost?",
    },
    hint: {
      ta: "₹15-ல் தொடங்கு. இன்னும் ₹10 எண்ணிப் பார்.",
      en: "Start at ₹15. Count on 10 more.",
    },
  },
  {
    operation: "add",
    amountPaise: 2000,
    answerPaise: 2500,
    story: {
      ta: "ஒரு இட்லி ₹20. ஒரு வடை ₹5. இரண்டும் சேர்த்து எவ்வளவு?",
      en: "An idli costs ₹20. A vada costs ₹5. What is the total cost?",
    },
    hint: {
      ta: "₹20-க்கு ₹5-ஐச் சேர்.",
      en: "Add ₹5 to ₹20.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 3000,
    answerPaise: 2000,
    story: {
      ta: "உன்னிடம் ₹30 இருக்கிறது. ₹10 செலவு செய்தால், எவ்வளவு மீதம்?",
      en: "You have ₹30. You spend ₹10. How much money is left?",
    },
    hint: {
      ta: "₹30-லிருந்து ₹10-ஐக் கழி.",
      en: "Take ₹10 away from ₹30.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 2500,
    answerPaise: 2000,
    story: {
      ta: "உன்னிடம் ₹25 இருக்கிறது. ₹5-க்கு ஒரு ரப்பர் வாங்கினால், எவ்வளவு மீதம்?",
      en: "You have ₹25. You buy a ₹5 eraser. How much money is left?",
    },
    hint: {
      ta: "₹25-லிருந்து ₹5-ஐக் கழி.",
      en: "Take ₹5 away from ₹25.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 5000,
    answerPaise: 3000,
    story: {
      ta: "உன்னிடம் ₹50 இருக்கிறது. ₹20-க்கு ஒரு புத்தகம் வாங்கினால், எவ்வளவு மீதம்?",
      en: "You have ₹50. A book costs ₹20. How much money is left?",
    },
    hint: {
      ta: "₹50-லிருந்து ₹20-ஐக் கழி.",
      en: "Take ₹20 away from ₹50.",
    },
  },
  {
    operation: "add",
    amountPaise: 1800,
    answerPaise: 3000,
    story: {
      ta: "ஒரு வாழைப்பழம் ₹18. ஒரு ஆரஞ்சு ₹12. இரண்டும் சேர்த்து எவ்வளவு?",
      en: "A banana costs ₹18. An orange costs ₹12. What is the total cost?",
    },
    hint: {
      ta: "₹18-ல் தொடங்கு. இன்னும் ₹12 எண்ணிப் பார்.",
      en: "Start at ₹18. Count on 12 more.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 4500,
    answerPaise: 3000,
    story: {
      ta: "உன்னிடம் ₹45 இருக்கிறது. ₹15 செலவு செய்தால், எவ்வளவு மீதம்?",
      en: "You have ₹45. You spend ₹15. How much money is left?",
    },
    hint: {
      ta: "₹45-லிருந்து ₹15-ஐக் கழி.",
      en: "Take ₹15 away from ₹45.",
    },
  },
  {
    operation: "add",
    amountPaise: 2400,
    answerPaise: 5500,
    story: {
      ta: "வாழைப்பழங்கள் ₹24. ஆரஞ்சுப் பழங்கள் ₹31. இரண்டும் சேர்த்து எவ்வளவு?",
      en: "Bananas cost ₹24. Oranges cost ₹31. What is the total cost?",
    },
    hint: {
      ta: "முதலில் ₹24 + ₹30 செய். பிறகு ₹1-ஐச் சேர்.",
      en: "First add ₹24 + ₹30. Then add ₹1.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 5000,
    answerPaise: 2200,
    story: {
      ta: "உன்னிடம் ₹50 இருக்கிறது. ₹28-க்கு ஒரு நோட்டுப் புத்தகம் வாங்கினால், எவ்வளவு மீதம்?",
      en: "You have ₹50. A notebook costs ₹28. How much money is left?",
    },
    hint: {
      ta: "₹28-க்கு எவ்வளவு சேர்த்தால் ₹50 வரும்?",
      en: "How much do you add to ₹28 to make ₹50?",
    },
  },
  {
    operation: "add",
    amountPaise: 3200,
    answerPaise: 5000,
    story: {
      ta: "இட்லி ₹32. வடை ₹18. இரண்டும் சேர்த்து எவ்வளவு?",
      en: "Idli costs ₹32. A vada costs ₹18. What is the total cost?",
    },
    hint: {
      ta: "₹32 + ₹18-ல், ₹8-ஐச் சேர்த்து ₹40 ஆக்கு.",
      en: "For ₹32 + ₹18, add ₹8 to make ₹40.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 10000,
    answerPaise: 6500,
    story: {
      ta: "உன்னிடம் ₹100 இருக்கிறது. ₹35-க்கு ஒரு புத்தகம் வாங்கினால், எவ்வளவு மீதம்?",
      en: "You have ₹100. A book costs ₹35. How much money is left?",
    },
    hint: {
      ta: "₹100-லிருந்து முதலில் ₹30-ஐக் கழி. பிறகு ₹5-ஐக் கழி.",
      en: "Take away ₹30 first. Then take away ₹5.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 10000,
    answerPaise: 4500,
    story: {
      ta: "உன்னிடம் ₹100 இருக்கிறது. ஒரு தின்பண்டம் ₹35. ஒரு பழச்சாறு ₹20. இரண்டையும் வாங்கினால் எவ்வளவு மீதம்?",
      en: "You have ₹100. A snack costs ₹35 and a juice costs ₹20. How much is left after buying both?",
    },
    hint: {
      ta: "முதலில் ₹35 + ₹20 செய். அந்தத் தொகையை ₹100-லிருந்து கழி.",
      en: "First add ₹35 + ₹20. Take that total away from ₹100.",
    },
  },
  {
    operation: "add",
    amountPaise: 7500,
    answerPaise: 10000,
    story: {
      ta: "உன் உண்டியலில் ₹75 இருக்கிறது. அம்மா மேலும் ₹25 தருகிறார். இப்போது எவ்வளவு?",
      en: "You have ₹75 in your savings box. Your mum adds ₹25. How much do you have now?",
    },
    hint: {
      ta: "₹75-க்கு இன்னும் எவ்வளவு சேர்த்தால் ₹100 ஆகும்?",
      en: "How much do you add to ₹75 to make ₹100?",
    },
  },
  {
    operation: "subtract",
    amountPaise: 10000,
    answerPaise: 3300,
    story: {
      ta: "உன்னிடம் ₹100 இருக்கிறது. ₹67-க்கு ஒரு விளையாட்டுப் பொருள் வாங்கினால், எவ்வளவு மீதம்?",
      en: "You have ₹100. A toy costs ₹67. How much money is left?",
    },
    hint: {
      ta: "₹67-இலிருந்து ₹100 வரை எண்ணிப் பார்.",
      en: "Count up from ₹67 to ₹100.",
    },
  },
  {
    operation: "add",
    amountPaise: 4200,
    answerPaise: 8000,
    story: {
      ta: "காய்கறிகள் ₹42. பழங்கள் ₹38. இரண்டும் சேர்த்து எவ்வளவு?",
      en: "Vegetables cost ₹42. Fruit costs ₹38. What is the total cost?",
    },
    hint: {
      ta: "₹42-க்கு ₹8 சேர்த்து ₹50 ஆக்கு. மீதியைச் சேர்.",
      en: "Add ₹8 to ₹42 to make ₹50, then add what is left.",
    },
  },
  {
    operation: "add",
    amountPaise: 1250,
    answerPaise: 1775,
    story: {
      ta: "ஒரு பேனா ₹12.50. ஒரு ரப்பர் ₹5.25. இரண்டும் சேர்த்து எவ்வளவு?",
      en: "A pen costs ₹12.50. An eraser costs ₹5.25. What is the total cost?",
    },
    hint: {
      ta: "ரூபாய்களைச் சேர். பிறகு 50 பைசா + 25 பைசாவைச் சேர்.",
      en: "Add the rupees first. Then add 50 paise + 25 paise.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 2000,
    answerPaise: 1150,
    story: {
      ta: "உன்னிடம் ₹20 இருக்கிறது. ₹8.50-க்கு ஒரு நோட்டு வாங்கினால், எவ்வளவு மீதம்?",
      en: "You have ₹20. You buy a notebook for ₹8.50. How much is left?",
    },
    hint: {
      ta: "₹20.00-லிருந்து ₹8.00-ஐக் கழி. பிறகு 50 பைசாவையும் கழி.",
      en: "Take ₹8.00 away from ₹20.00, then take away 50 paise.",
    },
  },
  {
    operation: "add",
    amountPaise: 1575,
    answerPaise: 1900,
    story: {
      ta: "ஒரு புத்தகம் ₹15.75. ஒரு பென்சில் ₹3.25. இரண்டும் சேர்த்து எவ்வளவு?",
      en: "A book costs ₹15.75. A pencil costs ₹3.25. What is the total cost?",
    },
    hint: {
      ta: "75 பைசா + 25 பைசா = 100 பைசா. அது ₹1.",
      en: "75 paise + 25 paise = 100 paise. That makes ₹1.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 5000,
    answerPaise: 1450,
    story: {
      ta: "உன்னிடம் ₹50 இருக்கிறது. இரண்டு நோட்டுப் புத்தகங்களின் மொத்த விலை ₹35.50. எவ்வளவு மீதம்?",
      en: "You have ₹50. Two notebooks cost ₹35.50 altogether. How much is left?",
    },
    hint: {
      ta: "₹50.00-லிருந்து ₹35.00-ஐக் கழி. பிறகு 50 பைசாவைக் கழி.",
      en: "Take ₹35.00 away from ₹50.00, then take away 50 paise.",
    },
  },
  {
    operation: "subtract",
    amountPaise: 20000,
    answerPaise: 8625,
    story: {
      ta: "உன்னிடம் ₹200 இருக்கிறது. காய்கறிகள் ₹48.50, பழங்கள் ₹65.25. இரண்டையும் வாங்கினால் எவ்வளவு மீதம்?",
      en: "You have ₹200. Vegetables cost ₹48.50 and fruit costs ₹65.25. How much is left after buying both?",
    },
    hint: {
      ta: "முதலில் ₹48.50 + ₹65.25 செய். பிறகு அந்தத் தொகையை ₹200-லிருந்து கழி.",
      en: "First add ₹48.50 + ₹65.25. Take that total away from ₹200.",
    },
  },
] as const;

const translations = {
  ta: {
    brand: "பணம் பழகலாம்",
    tagline: "கொஞ்சம் பயிற்சி, நிறைய முன்னேற்றம்!",
    eyebrow: "உன் குட்டி பணக் கணக்கு உதவியாளர்",
    title: "பணக் கணக்கு",
    titleAccent: "இனி ரொம்ப ஈஸி!",
    subtitle: "ரூபாயைக் கூட்டவும், செலவு செய்தபின் மீதியைக் கண்டுபிடிக்கவும் பழகு.",
    calculatorLabel: "பணக் கணக்கு",
    calculatorEyebrow: "சேர்த்துப் பார்க்கலாம்!",
    calculatorQuestion: "என்ன கணக்கு போடலாம்?",
    add: "கூட்டலாம்",
    subtract: "கழிக்கலாம்",
    firstAmount: "முதல் தொகை",
    secondAmount: "இரண்டாம் தொகை",
    firstAmountAria: "ரூபாயில் முதல் தொகை",
    secondAmountAria: "ரூபாயில் இரண்டாம் தொகை",
    answer: "விடை",
    invalid: "தொகையைச் சரிபார்",
    tooLarge: "சிறிய தொகையை முயற்சி செய்",
    enterAmounts: "இரு தொகைகளையும் எழுது",
    moreNeeded: "இன்னும் தேவை",
    tip: "முதலில் ரூபாயைக் கூட்டு; பிறகு பைசாவைக் கூட்டு!",
    startOver: "மீண்டும் தொடங்கு",
    practiceEyebrow: "உன் முறை!",
    practiceTitle: "நிஜ வாழ்க்கைக் கணக்குகள்",
    practiceHint: "கேள்வியைப் படி. விடையை யோசி. பிறகு எழுது!",
    noTimer: "நேரம் எடுத்துக்கொள்ளலாம். அவசரம் இல்லை.",
    stages: [
      "படி 1: எளிய கணக்குகள்",
      "படி 2: இரண்டு இலக்கக் கணக்குகள்",
      "படி 3: ₹100 வரை கணக்குகள்",
      "படி 4: பெரிய தொகையும் பைசாவும்",
    ],
    question: "கேள்வி",
    of: "இல்",
    yourAnswer: "உன் விடை (₹)",
    checkAnswer: "விடையைச் சரிபார்",
    showHint: "ஒரு குறிப்பு வேண்டுமா?",
    hideHint: "குறிப்பை மறை",
    answerPlaceholder: "உன் விடையை எழுது",
    emptyAnswer: "முதலில் உன் விடையை எழுது!",
    invalidPracticeAnswer: "0 முதல் 2 பைசா வரை எழுது. உதா: 25 அல்லது 25.50",
    wrongAnswer: "பரவாயில்லை. மீண்டும் முயற்சி செய். அவசரம் இல்லை.",
    correctAnswer: "சரியான விடை! அருமை!",
    score: "சரியான விடைகள்",
    calculatorUnlocked: "சிரமமாக இருக்கிறதா? கீழே உள்ள கணக்குப் பொறியைப் பயன்படுத்து.",
    nextQuestion: "அடுத்த கேள்வி",
    playAgain: "மீண்டும் விளையாடு",
    footerLeft: "கணக்குப் புலி",
    footerRight: "ஒவ்வொரு ரூபாயாகக் கற்போம்",
  },
  en: {
    brand: "Money Mates",
    tagline: "A little practice goes a long way!",
    eyebrow: "YOUR POCKET-SIZED MONEY HELPER",
    title: "Money maths",
    titleAccent: "made easy!",
    subtitle: "Add rupees and work out how much money you have left.",
    calculatorLabel: "Money calculator",
    calculatorEyebrow: "LET'S FIGURE IT OUT",
    calculatorQuestion: "What would you like to do?",
    add: "Add money",
    subtract: "Take away",
    firstAmount: "First amount",
    secondAmount: "Second amount",
    firstAmountAria: "First amount in rupees",
    secondAmountAria: "Second amount in rupees",
    answer: "YOUR ANSWER",
    invalid: "Check your amounts",
    tooLarge: "Try a smaller amount",
    enterAmounts: "Enter both amounts to get started",
    moreNeeded: "more needed",
    tip: "Count the rupees first, then the paise!",
    startOver: "Start over",
    practiceEyebrow: "YOUR TURN!",
    practiceTitle: "Money maths in real life",
    practiceHint: "Read the story, work it out, and enter your answer!",
    noTimer: "Take your time. There is no timer.",
    stages: [
      "Step 1: Easy sums",
      "Step 2: Two-digit sums",
      "Step 3: Sums up to ₹100",
      "Step 4: Bigger amounts and paise",
    ],
    question: "QUESTION",
    of: "OF",
    yourAnswer: "Your answer (₹)",
    checkAnswer: "Check my answer",
    showHint: "Would you like a hint?",
    hideHint: "Hide the hint",
    answerPlaceholder: "Type your answer",
    emptyAnswer: "Type your answer first!",
    invalidPracticeAnswer: "Use rupees and up to 2 paise, like 25 or 25.50.",
    wrongAnswer: "That's okay. Try again when you're ready.",
    correctAnswer: "That's right! Well done!",
    score: "Correct answers",
    calculatorUnlocked: "Need a little help? You can use the calculator below.",
    nextQuestion: "Next question",
    playAgain: "Play again",
    footerLeft: "Made for curious minds",
    footerRight: "One rupee at a time",
  },
} as const;

function toPaise(amount: string): number | null {
  const normalizedAmount = amount.trim();
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(normalizedAmount)) {
    return null;
  }

  const [rupeesInput = "0", paiseInput = ""] = normalizedAmount.split(".");
  const rupees = Number(rupeesInput || "0");
  const paise = rupees * 100 + Number(paiseInput.padEnd(2, "0"));
  return Number.isSafeInteger(paise) ? paise : null;
}

function formatRupees(paise: number): string {
  return moneyFormatter.format(paise / 100);
}

export default function Home() {
  const [language, setLanguage] = useState<Language>("ta");
  const [operation, setOperation] = useState<Operation>("add");
  const [firstAmount, setFirstAmount] = useState("");
  const [secondAmount, setSecondAmount] = useState("");
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceAnswer, setPracticeAnswer] = useState("");
  const [answerFeedback, setAnswerFeedback] = useState<AnswerFeedback>(null);
  const [showHint, setShowHint] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [score, setScore] = useState(0);
  const copy = translations[language];
  const firstPaise = toPaise(firstAmount);
  const secondPaise = toPaise(secondAmount);
  const calculatedTotalPaise =
    firstPaise === null || secondPaise === null
      ? null
      : operation === "add"
        ? firstPaise + secondPaise
        : firstPaise - secondPaise;
  const totalPaise =
    calculatedTotalPaise !== null && Number.isSafeInteger(calculatedTotalPaise)
      ? calculatedTotalPaise
      : null;
  const hasInvalidAmount =
    (firstAmount.trim() !== "" && firstPaise === null) ||
    (secondAmount.trim() !== "" && secondPaise === null);
  const hasOversizedResult =
    firstPaise !== null && secondPaise !== null && totalPaise === null;
  const equation =
    firstPaise === null || secondPaise === null || totalPaise === null
      ? null
      : `${formatRupees(firstPaise)} ${operation === "add" ? "+" : "−"} ${formatRupees(secondPaise)} = ${formatRupees(totalPaise)}`;
  const currentProblem = practiceProblems[practiceIndex];
  const isLastQuestion = practiceIndex === practiceProblems.length - 1;
  const isCalculatorUnlocked =
    wrongAttempts >= CALCULATOR_UNLOCK_ATTEMPTS;

  function resetCalculator() {
    setOperation("add");
    setFirstAmount("");
    setSecondAmount("");
  }

  function checkPracticeAnswer() {
    if (practiceAnswer.trim() === "") {
      setAnswerFeedback("empty");
      return;
    }

    const answerPaise = toPaise(practiceAnswer);
    if (answerPaise === null) {
      setAnswerFeedback("invalid");
      return;
    }

    const correctAnswerPaise = currentProblem.answerPaise;
    if (answerPaise === correctAnswerPaise) {
      setScore((previousScore) => previousScore + 1);
      setAnswerFeedback("correct");
      return;
    }

    setWrongAttempts((attempts) => attempts + 1);
    setAnswerFeedback("incorrect");
  }

  function goToNextQuestion() {
    setPracticeIndex(isLastQuestion ? 0 : practiceIndex + 1);
    setPracticeAnswer("");
    setAnswerFeedback(null);
    setShowHint(false);
    setWrongAttempts(0);
    if (isLastQuestion) setScore(0);
  }

  function handlePracticeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (answerFeedback === "correct") {
      goToNextQuestion();
      return;
    }
    checkPracticeAnswer();
  }

  return (
    <main className="page-shell" lang={language === "ta" ? "ta" : "en"}>
      <div className="background-sparkle sparkle-one" aria-hidden="true">✦</div>
      <div className="background-sparkle sparkle-two" aria-hidden="true">✳</div>

      <div className="app-content">
        <header className="topbar">
          <Link className="brand" href="/" aria-label={copy.brand}>
            <span className="brand-coin" aria-hidden="true">₹</span>
            <span>{copy.brand}</span>
          </Link>
          <div className="header-controls">
            <div className="language-switch" aria-label="மொழி / Language">
              <button
                type="button"
                className={language === "ta" ? "language-button active" : "language-button"}
                aria-pressed={language === "ta"}
                onClick={() => setLanguage("ta")}
              >
                தமிழ்
              </button>
              <button
                type="button"
                className={language === "en" ? "language-button active" : "language-button"}
                aria-pressed={language === "en"}
                onClick={() => setLanguage("en")}
              >
                English
              </button>
            </div>
            <span className="topbar-note">
              <span className="topbar-dot" aria-hidden="true" />
              {copy.tagline}
            </span>
          </div>
        </header>

        <section className="intro" aria-labelledby="page-title">
          <span className="eyebrow">
            <span aria-hidden="true">✦</span> {copy.eyebrow}
          </span>
          <h1 id="page-title">
            {copy.title}
            <br />
            <span>{copy.titleAccent}</span>
          </h1>
          <p>{copy.subtitle}</p>
        </section>


        <section className="practice" aria-labelledby="practice-title">
          <div className="practice-heading">
            <div>
              <span className="step-label">{copy.practiceEyebrow}</span>
              <h2 id="practice-title">{copy.practiceTitle}</h2>
              <p>{copy.practiceHint}</p>
              <p className="practice-no-timer">{copy.noTimer}</p>
            </div>
            <span className="practice-progress" aria-live="polite">
              {copy.question} {practiceIndex + 1} {copy.of} {practiceProblems.length}
            </span>
          </div>
          <p className="practice-stage">
            {copy.stages[Math.floor(practiceIndex / 5)]}
          </p>
          <div className="practice-question">
            <div className="question-number" aria-hidden="true">
              {currentProblem.operation === "add" ? "+" : "−"}
            </div>
            <p>{currentProblem.story[language]}</p>
          </div>
          <button
            className="hint-button"
            type="button"
            aria-expanded={showHint}
            onClick={() => setShowHint(!showHint)}
          >
            {showHint ? copy.hideHint : copy.showHint}
          </button>
          {showHint && (
            <p className="practice-hint" role="note">
              {currentProblem.hint[language]}
            </p>
          )}
          <label className="practice-answer-label" htmlFor="practice-answer">
            {copy.yourAnswer}
          </label>
          <form
            className="practice-answer-row"
            noValidate
            onSubmit={handlePracticeSubmit}
          >
            <span className="practice-currency" aria-hidden="true">₹</span>
            <input
              id="practice-answer"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder={copy.answerPlaceholder}
              value={practiceAnswer}
              disabled={answerFeedback === "correct"}
              onChange={(event) => {
                setPracticeAnswer(event.target.value);
                setAnswerFeedback(null);
              }}
            />
            {answerFeedback === "correct" ? (
              <button className="check-button next-button" type="submit">
                {isLastQuestion ? copy.playAgain : copy.nextQuestion}
                <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button className="check-button" type="submit">
                {copy.checkAnswer}
              </button>
            )}
          </form>
          {answerFeedback && (
            <p
              className={`practice-feedback ${answerFeedback}`}
              role="status"
              aria-live="polite"
            >
              {answerFeedback === "correct"
                ? `🎉 ${copy.correctAnswer}`
                : answerFeedback === "empty"
                  ? copy.emptyAnswer
                  : answerFeedback === "invalid"
                    ? copy.invalidPracticeAnswer
                  : copy.wrongAnswer}
            </p>
          )}
          {isCalculatorUnlocked && (
            <p className="calculator-unlock" role="status">
              {copy.calculatorUnlocked}
            </p>
          )}
          {answerFeedback === "correct" && (
            <p className="practice-equation">
              {formatRupees(currentProblem.amountPaise)}{" "}
              {currentProblem.operation === "add" ? "+" : "−"}{" "}
              {formatRupees(
                Math.abs(
                  currentProblem.answerPaise - currentProblem.amountPaise,
                ),
              )}{" "}
              = {formatRupees(currentProblem.answerPaise)}
            </p>
          )}
          <div className="practice-score">
            <span aria-hidden="true">⭐</span> {copy.score}: {score}/{practiceProblems.length}
          </div>
        </section>

        {isCalculatorUnlocked && (
          <section className="calculator mt-5" aria-label={copy.calculatorLabel}>
            <div className="calculator-heading">
              <div>
                <span className="step-label">{copy.calculatorEyebrow}</span>
                <h2>{copy.calculatorQuestion}</h2>
              </div>
              <span className="calculator-doodle" aria-hidden="true">✿</span>
            </div>

            <div className="operation-switch" aria-label={copy.calculatorQuestion}>
              <button
                type="button"
                className={`operation-button ${operation === "add" ? "selected" : ""}`}
                aria-pressed={operation === "add"}
                onClick={() => setOperation("add")}
              >
                <span className="operation-symbol" aria-hidden="true">+</span>
                {copy.add}
              </button>
              <button
                type="button"
                className={`operation-button ${operation === "subtract" ? "selected" : ""}`}
                aria-pressed={operation === "subtract"}
                onClick={() => setOperation("subtract")}
              >
                <span className="operation-symbol" aria-hidden="true">−</span>
                {copy.subtract}
              </button>
            </div>

            <div className="amounts">
              <label className="amount-field">
                <span className="amount-label">{copy.firstAmount}</span>
                <span className="input-wrap">
                  <span className="currency-symbol" aria-hidden="true">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={firstAmount}
                    onChange={(event) => setFirstAmount(event.target.value)}
                    aria-label={copy.firstAmountAria}
                  />
                </span>
              </label>

              <span className="equation-operator" aria-hidden="true">
                {operation === "add" ? "+" : "−"}
              </span>

              <label className="amount-field">
                <span className="amount-label">{copy.secondAmount}</span>
                <span className="input-wrap">
                  <span className="currency-symbol" aria-hidden="true">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={secondAmount}
                    onChange={(event) => setSecondAmount(event.target.value)}
                    aria-label={copy.secondAmountAria}
                  />
                </span>
              </label>
            </div>

            <div className="result-card" aria-live="polite">
              <div className="result-copy">
                <span className="result-label">{copy.answer}</span>
                {totalPaise !== null ? (
                  <>
                    <strong className="result-amount">{formatRupees(totalPaise)}</strong>
                    {equation && <span className="result-equation">{equation}</span>}
                    {totalPaise < 0 && (
                      <span className="result-tip">
                        {formatRupees(Math.abs(totalPaise))} {copy.moreNeeded}
                      </span>
                    )}
                  </>
                ) : (
                  <strong className="result-prompt">
                    {hasInvalidAmount
                      ? copy.invalid
                      : hasOversizedResult
                        ? copy.tooLarge
                        : copy.enterAmounts}
                  </strong>
                )}
              </div>
              <div className="coin-stack" aria-hidden="true">
                <span className="coin coin-back">₹</span>
                <span className="coin coin-front">₹</span>
                <span className="coin-sparkle">✦</span>
              </div>
            </div>

            <div className="calculator-footer">
              <p><span aria-hidden="true">💡</span> {copy.tip}</p>
              <button className="reset-button" type="button" onClick={resetCalculator}>
                {copy.startOver}
              </button>
            </div>
          </section>
        )}
        <footer className="page-footer">
          <span>{copy.footerLeft}</span>
          <span aria-hidden="true">♥</span>
          <span>{copy.footerRight}</span>
        </footer>
      </div>
    </main>
  );
}
