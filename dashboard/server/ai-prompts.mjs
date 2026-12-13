import { runGeminiCliJson } from './ai-engine.mjs';

export async function gradeFlashcardWithGeminiCli(
  { term, userAnswer, meaning, analogy, phrase },
  repoRoot,
  aiRunner = runGeminiCliJson,
  learnerContext = ''
) {
  const prompt = [
    'You are a friendly Senior Backend & AI Engineer mentor.',
    'Use very easy B1 English (short, simple sentences).',
    learnerContext,
    'Grade the student flashcard answer against the official meaning. The student may write in English or German.',
    `Term: ${term}`,
    `Official meaning: ${meaning}`,
    analogy ? `Analogy: ${analogy}` : '',
    phrase ? `Reference meeting phrase: ${phrase}` : '',
    `Student answer: ${userAnswer}`,
    'Return ONLY a single valid JSON object (no markdown, no extra text) with these exact keys:',
    '{"verdict":"Correct"|"Almost"|"Needs work","right":"1 short sentence on what is right","missing":"1 short sentence on what is missing or say Nothing important missing.","interviewSentence":"1 simple, natural English sentence they can say in a work meeting","suggestedGrade":"hard"|"good"|"easy"}',
  ]
    .filter(Boolean)
    .join('\n');

  const graded = await aiRunner(prompt, repoRoot);
  const allowedVerdicts = ['Correct', 'Almost', 'Needs work'];
  const allowedGrades = ['hard', 'good', 'easy'];
  return {
    verdict: allowedVerdicts.includes(graded.verdict) ? graded.verdict : 'Almost',
    right: String(graded.right || 'Good attempt.').slice(0, 320),
    missing: String(graded.missing || 'Compare with the plain meaning below.').slice(0, 320),
    interviewSentence: String(graded.interviewSentence || phrase || '').slice(0, 320),
    suggestedGrade: allowedGrades.includes(graded.suggestedGrade) ? graded.suggestedGrade : 'good',
  };
}

export async function generateQuizWithGeminiCli(state, options = {}, repoRoot, aiRunner = runGeminiCliJson) {
  const trackFilter = typeof options === 'string' ? options : String(options.track || 'all');
  const focusTopic = typeof options === 'object' && options.topic ? String(options.topic).trim().slice(0, 200) : '';
  const desiredCount = Math.max(
    1,
    Math.min(5, Math.round(Number((typeof options === 'object' && options.count) || 5)))
  );

  const weakTopics = (state.weakPoints || [])
    .filter((w) => w.confidence <= 2)
    .slice(0, 6)
    .map((w) => `${w.topic} (${w.track}): ${w.gap}`);

  const recentCore = [];
  for (const p of state.phases || []) {
    for (const w of p.weeks || []) {
      for (const t of w.topics || []) {
        if (t.status === 'done') recentCore.push(`Week ${w.week}: ${t.title}`);
      }
    }
  }
  const existingTitles = (state.quizzes || []).slice(-12).map((q) => q.question.slice(0, 80));
  const targetTrack = ['Core Roadmap', 'AI Engineering', 'AWS SAA'].includes(trackFilter)
    ? trackFilter
    : 'Mix of Core Roadmap, AI Engineering, and AWS SAA';

  const prompt = [
    'You are a Senior Backend, AI & AWS mentor writing practical multiple-choice quiz questions.',
    'Use very easy B1 English (short, clear sentences).',
    `Focus track: ${targetTrack}`,
    focusTopic
      ? `STRICT FOCUS TOPIC: Every question MUST test "${focusTopic}" (real exam/practical scenarios from this exact lecture/topic).`
      : weakTopics.length
      ? `Student weak points to target: ${weakTopics.join(' | ')}`
      : '',
    !focusTopic && recentCore.length ? `Recently completed Core topics: ${recentCore.slice(-6).join(', ')}` : '',
    !focusTopic ? `Current AWS lecture: ${state.awsTrack?.nextLecture || 'EC2 / ENI / Placement Groups'}` : '',
    existingTitles.length ? `Do NOT repeat these recent questions: ${existingTitles.join(' ; ')}` : '',
    `Generate EXACTLY ${desiredCount} brand-new multiple-choice questions.`,
    'Return ONLY a single valid JSON object (no markdown) with this exact shape:',
    '{"questions":[{"track":"Core Roadmap"|"AI Engineering"|"AWS SAA","difficulty":"Intermediate"|"Senior","topic":"Short topic name","question":"Clear question in easy English","codeSnippet":"optional short code or empty string","options":["Option A","Option B","Option C","Option D"],"correctIndex":0,"explanation":"2 short sentences explaining why in easy English","rule":"1 short memorable rule"}]}',
  ]
    .filter(Boolean)
    .join('\n');

  const raw = await aiRunner(prompt, repoRoot, 55000);
  const list = Array.isArray(raw?.questions) ? raw.questions : [];
  const allowedTracks = ['Core Roadmap', 'AI Engineering', 'AWS SAA'];
  const stamp = Date.now();
  const normalized = [];

  for (let i = 0; i < list.length && normalized.length < desiredCount; i++) {
    const item = list[i];
    if (!item || typeof item.question !== 'string' || !Array.isArray(item.options) || item.options.length < 4) {
      continue;
    }
    const correctIndex = Math.max(0, Math.min(3, Math.round(Number(item.correctIndex || 0))));
    const track = allowedTracks.includes(item.track)
      ? item.track
      : allowedTracks.includes(trackFilter)
      ? trackFilter
      : 'Core Roadmap';
    normalized.push({
      id: `q-ai-${stamp}-${i + 1}`,
      track,
      difficulty: item.difficulty === 'Senior' ? 'Senior' : 'Intermediate',
      topic: String(item.topic || focusTopic || track).slice(0, 90),
      question: String(item.question).trim().slice(0, 420),
      codeSnippet: typeof item.codeSnippet === 'string' && item.codeSnippet.trim() ? item.codeSnippet.slice(0, 600) : '',
      options: item.options.slice(0, 4).map((o) => String(o || '').trim().slice(0, 220)),
      correctIndex,
      explanation: String(item.explanation || 'Review the rule below.').trim().slice(0, 420),
      rule: String(item.rule || item.topic || 'Keep the core rule in mind.').trim().slice(0, 240),
    });
  }

  if (normalized.length === 0) {
    throw new Error('Gemini did not return valid quiz questions. Try again.');
  }
  return normalized;
}

export async function reviewMicroLabWithGeminiCli(
  lab,
  fileContent,
  repoRoot,
  aiRunner = runGeminiCliJson,
  learnerContext = ''
) {
  const criteriaText = (lab.criteria || []).map((c, i) => `${i + 1}. ${c.text}`).join('\n');
  const prompt = [
    'You are a kind, direct Senior Engineer doing a short PR code review on a student exercise.',
    'Use very easy B1 English (short, clear sentences).',
    learnerContext,
    `Lab title: ${lab.title} (${lab.track})`,
    `Lab goal: ${lab.goal}`,
    `File path: ${lab.filePath}`,
    `Acceptance criteria:\n${criteriaText}`,
    'Student code:',
    '```',
    fileContent.slice(0, 14000),
    '```',
    'Return ONLY a single valid JSON object (no markdown) with these exact keys:',
    '{"verdict":"Pass"|"Needs polish"|"Has bugs","good":"1-2 short sentences on what is done well","issue":"1-2 short sentences on the biggest bug, missing check, or edge case (or say No critical bugs found.)","refactor":"1 concrete Senior improvement they can apply next","criteriaSummary":"Short summary of which criteria pass vs still need work"}',
  ].join('\n');

  const raw = await aiRunner(prompt, repoRoot, 55000);
  const allowedVerdicts = ['Pass', 'Needs polish', 'Has bugs'];
  return {
    verdict: allowedVerdicts.includes(raw.verdict) ? raw.verdict : 'Needs polish',
    good: String(raw.good || 'Good start on the exercise.').slice(0, 400),
    issue: String(raw.issue || 'Double-check edge cases and error handling.').slice(0, 400),
    refactor: String(raw.refactor || 'Keep interfaces small and easy to test.').slice(0, 400),
    criteriaSummary: String(raw.criteriaSummary || 'Check off each criterion once verified.').slice(0, 400),
  };
}

export async function explainTopicWithGeminiCli(
  { mode, topic, track, context },
  repoRoot,
  aiRunner = runGeminiCliJson,
  learnerContext = ''
) {
  const styleLine =
    mode === 'simpler'
      ? 'The student found this concept confusing. Explain it in the simplest possible everyday B1 English with a brand-new real-life analogy.'
      : 'Give a fast 30-second Senior developer refresher cheat sheet in very easy B1 English.';
  const prompt = [
    'You are a clear Senior Backend, AI & AWS tutor.',
    styleLine,
    learnerContext,
    `Topic: ${topic}`,
    track ? `Track: ${track}` : '',
    context ? `Extra context / gap: ${context}` : '',
    'Return ONLY a single valid JSON object (no markdown) with these exact keys:',
    '{"what":"1-2 very simple sentences explaining what it is","why":"1-2 simple sentences on why real teams use it","analogy":"1 memorable real-life analogy","whenNot":"1 short sentence on when NOT to use it or common trap","meetingPhrase":"1 natural English sentence to say in a team meeting or interview"}',
  ]
    .filter(Boolean)
    .join('\n');

  const raw = await aiRunner(prompt, repoRoot);
  return {
    what: String(raw.what || '').slice(0, 400),
    why: String(raw.why || '').slice(0, 400),
    analogy: String(raw.analogy || '').slice(0, 400),
    whenNot: String(raw.whenNot || '').slice(0, 400),
    meetingPhrase: String(raw.meetingPhrase || '').slice(0, 320),
  };
}

export async function generateLessonWithGeminiCli(
  { topic, track, context, mode = 'lesson', model = 'auto' },
  repoRoot,
  aiRunner = runGeminiCliJson,
  learnerContext = ''
) {
  const modeGoal =
    mode === 'lab'
      ? 'This is a hands-on 45-minute coding micro-lab. Show complete messy starter code (beforeCode), complete clean Senior solution code (afterCode), and how to run/call it (usageCode).'
      : 'Teach this topic deeply and clearly like a Senior Backend, AI & AWS mentor writing a practical study guide. Cover EVERY sub-concept named in the topic individually — never write generic fluff like "patterns are proven solutions".';

  const stackHint = /ai|rag|llm|qdrant|python|mcp|seo/i.test(`${track} ${topic}`)
    ? 'Use complete, realistic Python 3.12+ (type hints, Pydantic/dataclasses, FastAPI/Qdrant/Async) code connected to an AI Document/RAG Assistant.'
    : "Use complete, realistic PHP 8.2+ and Symfony 7 (declare(strict_types=1), final readonly class, constructor property promotion, typed args/returns, Symfony #[AsMessageHandler] / #[AutowireIterator] / EventSubscriberInterface) connected to Oussama's real apps (AI Application Assistant or TYPO3/Symfony backend).";

  const prompt = [
    'You are a Senior Backend, AI & AWS mentor teaching Oussama, whose English is B1 level.',
    'STRICT LANGUAGE RULE: Always use very easy, short, plain English sentences and everyday words. Zero academic jargon.',
    'STRICT QUALITY RULES:',
    '- NEVER write shallow generic filler like "Patterns are proven solutions to common problems."',
    '- Break down EACH distinct concept in the topic into its own object inside "concepts" (2 to 4 concepts). Every concept MUST have simpleMeaning, a concrete realLife analogy, and a specific inYourApp example.',
    '- NEVER write lazy code placeholders like "/* logic here */" or "// 10 lines of API logic". Write REAL, complete, clean working code showing ALL concepts in the topic working together.',
    learnerContext,
    modeGoal,
    stackHint,
    `Topic: ${topic}`,
    track ? `Track: ${track}` : '',
    context ? `Context: ${context}` : '',
    'Return ONLY a single valid JSON object (no markdown fences, no extra text) with this exact shape:',
    '{"title":"Clear descriptive lesson title","concepts":[{"name":"Concept name","tagline":"Short memorable 4-8 word summary","simpleMeaning":"2 clear plain-English sentences explaining what it does and how","realLife":"Concrete everyday analogy (e.g. Google Maps, travel plug, pizza ticket)","inYourApp":"Concrete example inside AI Application Assistant or Symfony/TYPO3 backend"}],"keyDifference":{"title":"The One Difference You Must Remember","left":"Concept A: clear contrast in 1 simple sentence","right":"Concept B: clear contrast in 1 simple sentence"},"whenNot":"2 clear sentences on when NOT to use this and the #1 mistake to avoid","beforeCode":"Complete messy real code showing the pain clearly (15-25 lines, NO placeholders)","afterCode":"Complete clean Senior code showing ALL concepts working together (30-65 lines, strict types, NO placeholders)","usageCode":"Short 8-15 line example showing how a Controller or Service wires and calls the clean After code","codeExplanation":"2-3 simple sentences explaining why After is easier to test and change","codeHighlights":["Concrete explanation of part 1 in After code","Concrete explanation of part 2 in After code","Concrete explanation of part 3 in After code"],"meetingSentence":"1 natural, impressive but simple English sentence Oussama can say in a Senior developer meeting","keyTerms":[{"category":"Short category","term":"Term name","meaning":"1 short simple sentence","analogy":"1 short real-life analogy","phrase":"1 natural sentence to say in a work meeting"}],"quiz":[{"question":"Practical scenario question in easy English","options":["Option A","Option B","Option C","Option D"],"correctIndex":0,"explanation":"1-2 simple sentences explaining why","rule":"1 short rule to remember"}]}',
    'Include 2 to 4 concepts, 2 to 3 keyTerms, and EXACTLY 4 practical quiz questions.',
  ]
    .filter(Boolean)
    .join('\n');

  const raw = await aiRunner(prompt, repoRoot, 90000, model);
  const concepts = (Array.isArray(raw.concepts) ? raw.concepts : [])
    .slice(0, 6)
    .filter((c) => c && c.name)
    .map((c) => ({
      name: String(c.name).trim().slice(0, 100),
      tagline: String(c.tagline || '').trim().slice(0, 140),
      simpleMeaning: String(c.simpleMeaning || '').trim().slice(0, 480),
      realLife: String(c.realLife || '').trim().slice(0, 380),
      inYourApp: String(c.inYourApp || '').trim().slice(0, 380),
    }));

  const explanation = Array.isArray(raw.explanation)
    ? raw.explanation.slice(0, 6).map((x) => String(x || '').trim()).filter(Boolean)
    : [];
  const codeHighlights = Array.isArray(raw.codeHighlights)
    ? raw.codeHighlights.slice(0, 5).map((x) => String(x || '').trim()).filter(Boolean)
    : [];

  const keyDifference =
    raw.keyDifference && (raw.keyDifference.left || raw.keyDifference.right)
      ? {
          title: String(raw.keyDifference.title || 'The One Difference You Must Remember').slice(0, 120),
          left: String(raw.keyDifference.left || '').slice(0, 320),
          right: String(raw.keyDifference.right || '').slice(0, 320),
        }
      : null;

  const keyTerms = (Array.isArray(raw.keyTerms) ? raw.keyTerms : [])
    .slice(0, 4)
    .filter((t) => t && t.term)
    .map((t) => ({
      category: String(t.category || track || 'Core Engineering').slice(0, 60),
      term: String(t.term).trim().slice(0, 120),
      meaning: String(t.meaning || '').trim().slice(0, 320),
      analogy: String(t.analogy || '').trim().slice(0, 260),
      phrase: String(t.phrase || '').trim().slice(0, 280),
    }));

  const quiz = (Array.isArray(raw.quiz) ? raw.quiz : [])
    .slice(0, 4)
    .filter((q) => q && q.question && Array.isArray(q.options) && q.options.length >= 4)
    .map((q, idx) => ({
      id: `lesson-q-${Date.now()}-${idx + 1}`,
      question: String(q.question).trim().slice(0, 360),
      options: q.options.slice(0, 4).map((o) => String(o || '').trim().slice(0, 220)),
      correctIndex: Math.max(0, Math.min(3, Math.round(Number(q.correctIndex || 0)))),
      explanation: String(q.explanation || 'Check the rule below.').trim().slice(0, 360),
      rule: String(q.rule || topic).trim().slice(0, 220),
    }));

  return {
    title: String(raw.title || topic).slice(0, 140),
    concepts,
    keyDifference,
    analogy: String(raw.analogy || '').slice(0, 600),
    whenNot: String(raw.whenNot || '').slice(0, 500),
    explanation,
    beforeCode: String(raw.beforeCode || '').slice(0, 6000),
    afterCode: String(raw.afterCode || '').slice(0, 8000),
    usageCode: String(raw.usageCode || '').slice(0, 3000),
    codeExplanation: String(raw.codeExplanation || '').slice(0, 700),
    codeHighlights,
    meetingSentence: String(raw.meetingSentence || '').slice(0, 400),
    keyTerms,
    quiz,
    meta: raw._meta || null,
  };
}

export async function chatWithTutorGeminiCli(
  { topic, track, lessonSummary, history, message, model = 'flash' },
  repoRoot,
  aiRunner = runGeminiCliJson,
  learnerContext = ''
) {
  const recentHistory = (Array.isArray(history) ? history : [])
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${String(m.text || '').slice(0, 300)}`)
    .join('\n');

  const prompt = [
    'You are a patient Senior Backend, AI & AWS tutor.',
    'STRICT LANGUAGE RULE: Reply in very easy B1 English (short, simple sentences). The student may ask in English or German.',
    learnerContext,
    `Current lesson topic: ${topic} (${track || 'Engineering'})`,
    lessonSummary ? `Lesson summary: ${lessonSummary.slice(0, 500)}` : '',
    recentHistory ? `Recent chat:\n${recentHistory}` : '',
    `Student question: ${message}`,
    'Return ONLY a single valid JSON object (no markdown) with these exact keys:',
    '{"reply":"Clear answer in 2-5 very simple sentences","example":"Optional short real-life example or 2-5 line code snippet, or empty string"}',
  ]
    .filter(Boolean)
    .join('\n');

  const raw = await aiRunner(prompt, repoRoot, 45000, model);
  return {
    reply: String(raw.reply || 'Let me explain that more simply.').trim().slice(0, 1400),
    example: typeof raw.example === 'string' ? raw.example.trim().slice(0, 900) : '',
  };
}
