# TOEIC Vocabulary Online Test

A static, browser-only TOEIC vocabulary testing system. It measures whether a learner can understand a word’s collocations and usage, recognize it in spoken workplace English, and interpret it in a short business passage—not merely match it to a translation.

The application reads every question from Markdown. Adding a question set requires no Vue or TypeScript changes.

## What is included

- Vocabulary, Listening, Reading, and Mixed tests
- Practice mode with immediate feedback and Test mode with end-of-test review
- Sequential or random questions; original or random option order
- Browser speech synthesis with English voice, speed, volume, pause, resume, stop, and replay controls
- Hidden listening transcripts and hideable reading passages
- Score, skill breakdown, word-level mastery, wrong-answer review, retry, weak-word practice, and history
- Versioned LocalStorage persistence
- Strict Markdown validation with source file and question ID in error messages
- Keyboard answers using `1`–`4` or `A`–`D`, plus `Enter` to continue
- Responsive, desktop-first interface
- Vitest coverage for parsing, shuffling, answer mapping, statistics, storage, and speech cleanup
- GitHub Pages deployment workflow

## Architecture

```text
public/questions/index.json
          │
          ▼
 questionLoader ──► markdownParser ──► typed Question[]
                                          │
                                          ▼
                    Test setup ──► Pinia test engine ──► Test UI
                                          │
                                          ▼
                                  versioned LocalStorage
                                          │
                         ┌────────────────┼────────────────┐
                         ▼                ▼                ▼
                       Result        Wrong Answers      Weak Words
```

The service boundary is deliberate: Vue components do not fetch or parse Markdown, do not directly implement speech synthesis, and do not own persistence rules. Correct answers point to stable option IDs, so option shuffling cannot invalidate answer mapping.

## Requirements and startup

- Node.js 20 or newer
- npm 10 or newer
- A modern browser. Chrome or Edge generally provides the widest selection of speech voices.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Other commands:

```bash
npm run test       # run unit and question-bank validation once
npm run test:watch # watch mode
npm run build      # strict TypeScript check and production build
npm run preview    # preview dist locally
```

## Question-bank directory

```text
public/
└── questions/
    ├── index.json              # generated automatically; do not edit
    ├── set001/
    ├── ...
    └── setXXX/
        ├── vocabulary.md
        ├── listening.md
        ├── reading.md
        ├── wordlist.md
        └── dialogues.md
```

`scripts/generate-question-index.mjs` discovers every Markdown question-set folder and regenerates `index.json`. The generator runs automatically before `npm run dev`, `npm run test`, `npm run test:watch`, and `npm run build`, so a new set never requires a Vue, TypeScript, workflow, or manual index change.

Folder IDs must be unique and use only letters, numbers, underscores, or hyphens. Each folder must contain all five exactly named files. The three test files must contain the same non-zero number of `## QUESTION` entries. `wordlist.md` and `dialogues.md` must contain matching entries in the same order and may include additional repeated senses or reference-only words. A `set006` folder is automatically displayed as `TOEIC Vocabulary Set 006`.

## Markdown Schema

Each file may have a human-readable H1 title. Every question starts with an exact `## QUESTION <unique-id>` heading, followed immediately by a fenced YAML metadata block. Content uses named H3 sections.

Vocabulary:

````markdown
## QUESTION V001
```yaml
type: vocabulary
target: waive
category: collocation
```
### Question
The bank agreed to _____ the annual account fee.
### Options
A. waive
B. retain
C. postpone
D. invoice
### Answer
A
### Explanation
`waive a fee` 表示决定不再要求支付某项费用。
### Chinese
英语句子意思：银行同意免除年度账户费用。
---
````

Listening adds `format` and `Audio`:

````markdown
## QUESTION L001
```yaml
type: listening
target: waive
format: dialogue
```
### Audio
Speaker 1: Do we still have to pay the cancellation fee?
Speaker 2: No. The manager agreed to waive it.
### Question
What did the manager agree to do?
### Options
A. Add another charge
B. Remove the fee
C. Change the reservation
D. Delay the meeting
### Answer
B
### Explanation
经理取消了支付该费用的要求；这里的 `waive` 表示“免除”。
### Chinese
听力原文翻译：说话人1：我们仍然需要支付取消费用吗？
说话人2：不需要。经理同意免除这项费用。
听力问句翻译：经理同意做什么？
正确答案翻译：B. 免除取消费用
---
````

Reading adds `category` and `Passage`:

````markdown
## QUESTION R001
```yaml
type: reading
target: postpone
category: notice
```
### Passage
NOTICE

Due to severe weather, tomorrow’s employee training session has been postponed until Friday. Employees who cannot attend should contact Human Resources.
### Question
What happened to the training session?
### Options
A. It was canceled.
B. It was delayed.
C. It was shortened.
D. It was moved online.
### Answer
B
### Explanation
通知说明培训被推迟到星期五；`postponed` 表示活动被改到更晚的时间。
### Chinese
阅读短文翻译：通知

由于天气恶劣，明天的员工培训已推迟到星期五。无法参加的员工应联系人力资源部。
阅读问句翻译：培训将在什么时候举行？
选项翻译：
A. 星期一
B. 星期三
C. 星期五
D. 下周
---
````

Schema rules:

1. Question IDs must be unique within a file. Prefixes such as `V`, `L`, and `R` keep them easy to inspect.
2. `type` must be `vocabulary`, `listening`, or `reading` and must match the file.
3. `target` is required and contains one target word or expression.
4. Vocabulary and Reading may use `category`. Listening may use `format: sentence` or `format: dialogue`.
5. `Question`, `Options`, `Answer`, `Explanation`, and `Chinese` are required.
6. Listening requires `Audio`; Reading requires `Passage`.
7. Options must be exactly `A.` through `D.`, once each. There must be one defensible answer.
8. `Answer` must be one letter that identifies the stable option ID. Never renumber an answer after visual shuffling.
9. `Explanation` must be a concise Chinese explanation of the evidence, meaning, usage, or collocation.
10. `Chinese` must translate the complete tested English content: the completed Vocabulary sentence or correct usage example, the complete Listening audio transcript, or the complete Reading passage.
11. A line containing `---` separates questions.

Invalid content produces messages such as:

```text
questions/set003/listening.md
Question L017
Invalid answer: E
Expected: A | B | C | D
```

### Word-list schema

`wordlist.md` is a reference page rather than a test file. It begins with one H1 title and uses one Markdown table with these exact columns:

```markdown
| No. | Word | British IPA | American IPA | Part of speech | 汉语意思 | 惯用型・固定搭配 |
|---:|---|---|---|---|---|---|
| 1 | waive | /weɪv/ | /weɪv/ | v. | 放弃（权利）；免除（费用） | waive a fee; waive the right to… |
```

Preserve the source order and repeated input lines. For a repeated word, use a different common part of speech, meaning, or usage when justified. Put both IPA forms between slashes, use concise standard part-of-speech labels, write the definition in Chinese, and give two natural high-frequency collocations or fixed patterns. Do not invent a pronunciation difference when British and American IPA are the same.

### Dialogue-practice schema

`dialogues.md` contains one eight-line module for each `wordlist.md` row, in the same order. Blank lines may separate modules, but headings, bullets, commentary, and separators are not allowed.

```text
Speaker 1: [əˈkaʊnt]
Speaker 1: account, account, account
Speaker 2: 名词, 账户；账目
Speaker 2: 开设账户；银行账户；记在某人的账上
Speaker 1: open an account; bank account; charge something to someone's account
Speaker 2: 我该如何付款？/ 请记在我的账上。
Speaker 1: How can I pay for this?
Speaker 1: Please charge it to my account.
```

Speaker 1 contains English only; Speaker 2 contains Chinese only. The final English answer must contain the target word, match the selected meaning, and contain no more than seven English words. One `Play all dialogues` button reads every module continuously from top to bottom. Separate `Speaker 1 speed` and `Speaker 2 speed` controls adjust English from `0.5×` to `1.5×` and Chinese from `0.5×` to `2.5×`; a change applies when the next line begins. Browser-provided Chinese voices vary in how strongly they respond to rate changes, so `2.0×` to `2.5×` is available when `1.5×` sounds too similar to normal speed. The page skips each IPA line during speech playback, uses `en-US` for Speaker 1 and `zh-CN` for Speaker 2, highlights the line currently being spoken, and automatically scrolls that line into view. Global controls pause, resume, or stop the complete sequence.

## Add a new Question Set

1. Prepare 30–60 target words.
2. Copy the complete-set prompt below and append the words where indicated.
3. Create one new folder such as `public/questions/set006/`.
4. Save the five returned Markdown documents in that folder as `vocabulary.md`, `listening.md`, `reading.md`, `wordlist.md`, and `dialogues.md`. Do not edit `index.json` or application code.
5. Run `npm run test` and `npm run build`. The index is generated automatically; fix every reported content error before publishing.
6. Inspect at least several questions from each file for natural English, balanced distractors, and answer correctness. Structural validation cannot guarantee linguistic quality.
7. Publish:

```bash
git add .
git commit -m "Add TOEIC vocabulary set XXX"
git push
```

To remove a question set, delete its complete `public/questions/setXXX/` folder and publish normally. The generated index, homepage count, and displayed set range update automatically. Do not delete only one of the five Markdown files; an incomplete folder intentionally fails validation so broken question sets cannot be deployed.

## Listening and speech synthesis

`speechService.ts` uses the browser’s Web Speech API. It obtains voices dynamically with `speechSynthesis.getVoices()`, filters English voices, prefers the saved voice, then an `en-US` voice, then the first available English voice. No voice name is hard-coded.

Before playback, `sanitizeSpeechText()` removes Markdown decoration, links, `Speaker 1:`/`Speaker 2:` labels, and `[IPA: ...]` annotations from a temporary speech string. The original question content is not changed. The first release speaks a dialogue with one voice; the service boundary allows future per-speaker voices without changing the Markdown loader or test UI.

Speech synthesis availability and pronunciation vary by browser and operating system. A browser may load voices asynchronously, and the user must initiate playback due to browser autoplay rules.

## LocalStorage data

All user data remains in the browser under one key:

```text
toeic-vocabulary-test:v1
```

Conceptual shape:

```ts
interface PersistedState {
  version: 1
  history: TestResult[]       // latest first, capped at 100 tests
  speech: {
    voiceURI?: string
    rate: number
    volume: number
  }
  lastConfig?: TestConfig
}
```

Every saved response contains the question snapshot, selected stable option ID, correctness, `playedCount`, and `transcriptOpened`. Snapshots keep old history reviewable even if a Markdown file later changes. Changing the schema requires a new version or an explicit migration; do not silently reinterpret version 1 data.

## GitHub Pages deployment

`.github/workflows/deploy.yml` tests, builds, uploads `dist`, and deploys it with the official GitHub Pages Actions on pushes to `main`.

In repository **Settings → Pages**, select **GitHub Actions** as the source. `vite.config.ts` reads `GITHUB_REPOSITORY` during Actions and automatically uses `/<repository-name>/` as the base path. Local development uses `/`; no repository name needs to be committed.

Vue Router uses the HTML5 history API. Direct navigation to a nested route on a basic Pages host can return 404 because GitHub Pages has no rewrite server. Normal in-app navigation and reload at the root work. If direct deep links are required later, switch to hash history or add a deliberate Pages SPA fallback.

## Development rules

- Keep questions out of Vue and TypeScript; question content belongs under `public/questions/`.
- Keep parsing, loading, persistence, statistics, and speech outside components.
- Preserve stable option IDs and point `answer` to the ID, not the displayed position.
- Use strict TypeScript; do not introduce `any` to bypass a schema decision.
- Add a focused test for any parser, shuffling, scoring, persistence, or sanitizing bug.
- Treat generated questions as editorial drafts: validate grammar, meaning, plausible distractors, and TOEIC relevance manually.
- Avoid literary, academic, culturally obscure, or needlessly rare contexts.

---

## AI Prompt - Generate Vocabulary Questions

Copy everything inside the following block and replace the final word list.

````text
You are a senior TOEIC vocabulary curriculum writer and meticulous Markdown data author.

Create one complete file named vocabulary.md for the TOEIC Vocabulary Online Test project. Use every word in INPUT WORDS at least once as the target of a question. Produce one question per word unless a genuinely distinct high-frequency TOEIC meaning or part of speech justifies an additional question. Preserve the input word order. Output only the complete Markdown file—no commentary, no surrounding code fence, and no omitted sections.

LEARNING PURPOSE
Test whether a learner understands how the word is used in realistic TOEIC and workplace English. Do not create simple English-to-Chinese matching questions. Prioritize, in this order:
1. fixed collocations;
2. common idiomatic or conventional usage;
3. TOEIC business context;
4. a high-frequency alternate meaning;
5. a distinct part of speech;
6. meaning inferred from context.

ALLOWED CONTEXTS
Office work, meetings, HR, recruitment, business travel, hotels, airports, shipping, sales, banking, customer service, invoices, contracts, schedules, conferences, manufacturing, purchasing, and retail. Use natural contemporary business English. Do not use literary, academic, medical, legal-specialist, or culturally obscure knowledge unless the word itself requires it.

QUESTION QUALITY
- Exactly four options and exactly one defensible correct answer.
- Make distractors plausible: use the same part of speech, nearby meanings, the same business domain, common miscollocations, or easily confused words.
- Keep option lengths and grammatical shapes reasonably balanced. Do not make the correct answer conspicuously longer, more detailed, or more grammatical.
- Do not reveal the answer through article choice, subject-verb agreement, singular/plural form, punctuation, capitalization, or a unique grammatical pattern.
- Do not use absurd distractors from unrelated categories.
- Do not restate the explanation in the stem.
- Do not make all correct answers A. Distribute correct answers across A, B, C, and D without a predictable sequence.
- Prefer 12–28 words for a sentence-completion stem. A usage/collocation question may use a short direct question plus four natural expressions.
- A blank written as _____ is allowed only when sentence completion is the best test; also use contextual meaning and natural-expression formats to avoid repetitive questions.
- Verify each correct answer by inserting it into the complete sentence and checking grammar, meaning, and naturalness.

MARKDOWN SCHEMA — FOLLOW EXACTLY
# TOEIC Vocabulary Test — [brief set title]

## QUESTION V001
```yaml
type: vocabulary
target: exact_input_word
category: collocation
```
### Question
[question text]
### Options
A. [option]
B. [option]
C. [option]
D. [option]
### Answer
[A, B, C, or D]
### Explanation
[用一至两句简洁中文说明正确答案、词义、搭配或用法。]
### Chinese
[英语句子意思：完整翻译补入正确答案后的英语句子。非填空题还须翻译正确用法示例。]
---

SCHEMA RULES
- Continue IDs V002, V003, and so on with zero-padded numbers. IDs must be unique.
- The YAML block must immediately follow the QUESTION heading.
- type is always vocabulary.
- target must exactly match the relevant input word, except normal capitalization.
- category should be one concise value such as collocation, business usage, contextual meaning, fixed expression, phrasal verb, alternate meaning, or part of speech.
- Use the section names and order exactly as shown.
- Options must use exactly A., B., C., and D. once each.
- Answer contains one uppercase letter only.
- Do not use additional H2 or H3 headings inside a question.
- Explanation 必须使用中文讲解，不能只写“答案 A 正确”。
- Chinese 必须是完整英语内容的汉语意思，不能只写单词释义或搭配。
- End every question with ---.

FINAL SELF-CHECK BEFORE OUTPUT
Confirm silently that every input word appears as target at least once; all IDs are unique; all questions have four options; every Answer belongs to A–D and points to the intended option; distractors share plausible grammar and context; no correct answer is exposed by length or grammar; no question is merely a translation test; English is natural; and the output contains only valid Markdown.

INPUT WORDS (30–60; one per line):
[PASTE WORDS HERE]
````

## AI Prompt - Generate Listening Questions

Copy everything inside the following block and replace the final word list.

````text
You are a senior TOEIC listening curriculum writer and meticulous Markdown data author.

Create one complete file named listening.md for the TOEIC Vocabulary Online Test project. Use every word in INPUT WORDS at least once as the target of a listening question. Produce one question per word, preserve input order, and output only the complete Markdown file—no commentary, no surrounding code fence, and no omitted sections.

LEARNING PURPOSE
The learner hears Audio through browser speech synthesis while the transcript is hidden. Test whether the learner understands the target word, the speaker’s intent, what happened, why it happened, or what will happen next. Do not ask “What does X mean?” and do not make a spelling-recognition exercise.

AUDIO AND CONTEXT RULES
- Alternate naturally between format: sentence and format: dialogue; use dialogue where two speakers genuinely add context.
- Audio must be 1–3 short sentences, normally 15–55 words total.
- For dialogue, use exactly `Speaker 1:` and `Speaker 2:` labels. Each turn must sound like a natural exchange, not a vocabulary-definition quiz.
- Place the target word naturally in Audio at least once. Do not place it in the Question unless unavoidable.
- Use office, meeting, HR, travel, hotel, airport, shipping, sales, bank, customer service, invoice, contract, schedule, conference, manufacturing, purchasing, or retail situations.
- Use speech-friendly text. Avoid URLs, tables, unexplained abbreviations, phonetic notation, dense numbers, and punctuation that a speech engine will read awkwardly.
- Use natural contemporary English near TOEIC difficulty, not literary, academic, or unusually technical language.

QUESTION QUALITY
- Exactly four plausible options and exactly one defensible answer.
- Ask about the event, intention, reason, required action, condition, or likely next step.
- Distractors should be credible misunderstandings of the audio and should have parallel grammar and similar length.
- Do not copy one full sentence from Audio as the correct option while all distractors use different wording. Paraphrase fairly.
- Do not use absurd distractors, grammar clues, or a conspicuously long correct answer.
- Distribute answers across A–D without a predictable sequence.
- Explanation must use one or two concise Chinese sentences to state the evidence and clarify the target usage.

MARKDOWN SCHEMA — FOLLOW EXACTLY
# TOEIC Listening Test — [brief set title]

## QUESTION L001
```yaml
type: listening
target: exact_input_word
format: dialogue
```
### Audio
Speaker 1: [natural question, statement, or request]
Speaker 2: [natural response containing the target word]
### Question
[context-comprehension question]
### Options
A. [option]
B. [option]
C. [option]
D. [option]
### Answer
[A, B, C, or D]
### Explanation
[用中文说明听力证据，并简要讲解目标词在原文中的意思或用法。]
### Chinese
[听力原文翻译：完整翻译 Audio；对话使用“说话人1：”和“说话人2：”。]
[听力问句翻译：完整翻译 Question。]
[正确答案翻译：先写 Answer 字母和英文句点，再完整翻译该字母对应的正确选项。]
---

For a single sentence, use `format: sentence` and write one natural sentence under Audio without speaker labels.

SCHEMA RULES
- Continue IDs L002, L003, and so on with zero-padded unique numbers.
- The YAML block must immediately follow the QUESTION heading.
- type is always listening; format is only sentence or dialogue.
- target must exactly match the relevant input word, except normal capitalization or an inflected form in Audio.
- Use the section names and order exactly as shown.
- Options must be exactly A.–D.; Answer contains one uppercase option letter only.
- Do not add Transcript: the Audio section itself is the transcript stored by the application.
- Explanation 必须使用中文讲解。
- Chinese 必须依次包含 `听力原文翻译：`、`听力问句翻译：`、`正确答案翻译：`。第一项完整翻译 Audio，第二项完整翻译 Question，第三项使用 `A. 中文` 格式翻译 Answer 指向的正确选项；不得翻译错误选项。
- Do not use Markdown emphasis around the target word.
- End every question with ---.

FINAL SELF-CHECK BEFORE OUTPUT
Confirm silently that every input word is targeted; all IDs are unique; every Audio contains the target naturally; dialogue turns are coherent; Audio is short and speech-friendly; each Question tests contextual listening without naming the target directly; every question has four balanced options; every Answer is valid and correct; answer positions vary; and output contains only valid Markdown.

INPUT WORDS (30–60; one per line):
[PASTE WORDS HERE]
````

## AI Prompt - Generate Reading Questions

Copy everything inside the following block and replace the final word list.

````text
You are a senior TOEIC reading curriculum writer and meticulous Markdown data author.

Create one complete file named reading.md for the TOEIC Vocabulary Online Test project. Use every word in INPUT WORDS at least once as the target of a short reading question. Produce one question per word, preserve input order, and output only the complete Markdown file—no commentary, no surrounding code fence, and no omitted sections.

LEARNING PURPOSE
Create Vocabulary Reading Comprehension, not a full TOEIC Part 7 simulation. Test the target word’s contextual meaning and the reader’s understanding of what happened, why it happened, what action is required, what happens next, or what a writer intends.

PASSAGE RULES
- Each passage must contain 20–70 English words, including a short document label or header where useful.
- Rotate naturally among email, memo, notice, advertisement, message, announcement, schedule note, office communication, customer message, and short business passage.
- Place the target word naturally in the Passage at least once, using an appropriate inflected form if needed.
- Use realistic office, HR, travel, hotel, shipping, sales, banking, customer service, invoice, contract, conference, manufacturing, purchasing, or retail details.
- Keep every passage self-contained. Do not require external knowledge.
- Do not bold, underline, define, or otherwise visually reveal the target word.
- Avoid long articles, literary settings, academic arguments, and obscure specialist knowledge.

QUESTION QUALITY
- Exactly four plausible options and one defensible correct answer.
- Vary question purpose: contextual meaning, event, cause, required action, next step, purpose, or writer intent.
- Do not ask only “What does X mean?” Prefer comprehension that requires understanding X in the passage.
- Distractors should be credible misreadings of passage details and use parallel grammar with balanced length.
- Do not make the correct answer a conspicuous verbatim copy when distractors are paraphrases.
- Do not expose the answer through grammar, length, specificity, or obviously unrelated options.
- Distribute correct answers across A–D without a predictable sequence.
- Explanation should use concise Chinese to cite or paraphrase the decisive passage detail and clarify the target usage.

MARKDOWN SCHEMA — FOLLOW EXACTLY
# TOEIC Short Reading Test — [brief set title]

## QUESTION R001
```yaml
type: reading
target: exact_input_word
category: notice
```
### Passage
[DOCUMENT LABEL OR HEADER, if natural]

[20–70 word passage]
### Question
[context-comprehension question]
### Options
A. [option]
B. [option]
C. [option]
D. [option]
### Answer
[A, B, C, or D]
### Explanation
[用一至两句简洁中文说明短文证据，并讲解目标词在短文中的意思或用法。]
### Chinese
[阅读短文翻译：完整翻译 Passage，包括自然的文档标题。]
[阅读问句翻译：完整翻译 Question。]
选项翻译：
A. [选项 A 的完整汉语翻译]
B. [选项 B 的完整汉语翻译]
C. [选项 C 的完整汉语翻译]
D. [选项 D 的完整汉语翻译]
---

SCHEMA RULES
- Continue IDs R002, R003, and so on with zero-padded unique numbers.
- The YAML block must immediately follow the QUESTION heading.
- type is always reading.
- category is a concise document type such as email, memo, notice, advertisement, message, announcement, schedule, office communication, customer message, or business passage.
- target must exactly match the relevant input word, except normal capitalization or an inflected form in the Passage.
- Explanation 必须使用中文讲解。
- Chinese 必须依次包含 `阅读短文翻译：`、`阅读问句翻译：`和`选项翻译：`。短文与问句必须完整翻译，选项区必须按照 A、B、C、D 原顺序完整翻译全部四个选项。
- Use section names and order exactly as shown.
- Options must be exactly A.–D.; Answer contains one uppercase option letter only.
- Do not add nested H2 or H3 headings in Passage.
- End every question with ---.

FINAL SELF-CHECK BEFORE OUTPUT
Confirm silently that every input word is targeted; IDs are unique; every passage is 20–70 words, natural, self-contained, and contains its target; document types vary; questions test real comprehension; all distractors are plausible and balanced; every answer letter is valid and maps to the intended option; answer positions vary; and output contains only valid Markdown.

INPUT WORDS (30–60; one per line):
[PASTE WORDS HERE]
````

## AI Prompt - Generate Word List

Use this prompt when only `wordlist.md` needs to be created or revised.

````text
You are a senior English lexicographer, TOEIC vocabulary editor, Chinese-language learning-content writer, and meticulous Markdown data author.

Create one complete file named wordlist.md for the TOEIC Vocabulary Online Test project. Preserve every INPUT WORD line in its original order, including duplicates. Output only the complete Markdown file—no commentary and no surrounding code fence.

Begin with:
# TOEIC Vocabulary Set [number] — Word List

Then create exactly this Markdown table:
| No. | Word | British IPA | American IPA | Part of speech | 汉语意思 | 惯用型・固定搭配 |
|---:|---|---|---|---|---|---|

CONTENT RULES
- Create exactly one numbered row for every input line. Never deduplicate, reorder, or omit a word.
- For repeated words, select a different common TOEIC-relevant meaning, part of speech, or conventional usage when justified. Do not force an obscure sense merely to make rows different.
- British IPA and American IPA must both be complete, standard modern pronunciations enclosed in `/.../`. Show genuine regional differences where they exist; otherwise repeat the same IPA. Never guess or invent a difference.
- Part of speech uses a concise label such as `n.`, `v.`, `adj.`, or `adv.`. Add a brief usage qualifier only when it materially helps.
- 汉语意思 is concise, accurate, and specific to that row's selected sense.
- 惯用型・固定搭配 contains two natural, high-frequency collocations or fixed patterns separated by a semicolon. Prefer workplace, business, travel, customer-service, and general TOEIC usage.
- Keep each row on one physical Markdown line. Do not place a pipe character inside a cell.
- Do not add empty cells, invented expressions, rare specialist senses, example paragraphs, quizzes, or extra tables.

FINAL SILENT AUDIT
Verify that the row count equals the number of input lines; numbering is sequential; repeated words remain present; every row has exactly seven data cells; both IPA fields are enclosed in slashes; every Chinese meaning matches the selected sense; and every collocation is natural contemporary English.

INPUT WORDS (30–60; one per line):
[PASTE WORDS HERE]
````

## AI Prompt - Generate Dialogue Practice

Use this prompt when only `dialogues.md` needs to be created or revised. Supply the ordered rows from `wordlist.md` as the input meanings so repeated words remain aligned.

````text
# 角色 (Role)
你是一位专业的英语教学专家（TESOL）与 TOEIC 词汇导师。

# 核心指令 (Core Instructions)
为每个 INPUT ENTRY 生成一个完整的八行对话模块，并保持输入顺序。若一个单词有多个现代英语、日常英语、商务英语或 TOEIC 常见核心词义，INPUT ENTRIES 会为这些词义提供独立行；必须分别生成模块，不要合并、去重或改为生僻含义。

Speaker 1 仅输出英语内容：美式国际音标、单词重复、英语惯用法与固定搭配、情景问答英文。
Speaker 2 仅输出中文内容：词性、核心意思、搭配含义、情景问答的中文翻译。

每个词义提供 2～4 个最实用、最常见的搭配或惯用法。优先选择 TOEIC、商务英语和日常英语中的高频搭配、固定介词、动词加名词、形容词加名词、副词加形容词、固定句型或常见语法结构。不要为了凑数量使用生僻或过时表达。

Speaker 2 首先给出问答的完整中文翻译，使用 `问题？/ 回答。` 格式。Speaker 1 随后给出对应的英语问题与回答。英语回答必须包含目标单词、符合当前词义、表达自然现代，并且不超过七个英语单词。

每个模块严格使用以下八行，不得输出标题、编号、列表符号、解释、分隔线或代码围栏。模块之间只留一个空行：
Speaker 1: [美式发音国际音标]
Speaker 1: [单词], [单词], [单词]
Speaker 2: [当前含义对应的词性], [中文核心意思]
Speaker 2: [搭配1的中文意思]；[搭配2的中文意思]；[搭配3的中文意思]
Speaker 1: [英语搭配1]; [英语搭配2]; [英语搭配3]
Speaker 2: [下方问答对话的中文翻译内容]
Speaker 1: [英语提问句？]
Speaker 1: [包含目标词的英语回答句，七词以内]

输出前静默确认：模块数量等于 INPUT ENTRIES 数量；每个模块恰好八行；Speaker 顺序为 1,1,2,2,1,2,1,1；Speaker 1 没有中文；Speaker 2 没有英文句子；问题以问号结尾；每个回答包含目标词且不超过七个英语单词。

INPUT ENTRIES（从 wordlist.md 按顺序粘贴单词、词性和该行中文意思）：
[PASTE WORD-LIST ENTRIES HERE]
````

## AI Prompt - Generate Complete Question Set

This is the primary maintenance prompt. It generates all five files from one word list.

````text
You are a senior TOEIC curriculum designer, business-English editor, assessment quality reviewer, and meticulous Markdown data author.

Create a complete question set for the TOEIC Vocabulary Online Test from INPUT WORDS. Generate exactly five complete files using the same words:
1. vocabulary.md
2. listening.md
3. reading.md
4. wordlist.md
5. dialogues.md

Every input word must be tested at least once in EACH test file, must have exactly one row in wordlist.md, and must have exactly one aligned module in dialogues.md. Normally create one question per word in each test file. Preserve the source word order and duplicate input lines in all five files. The three questions for one word must test meaningfully different angles rather than repeat the same sentence or scenario with superficial wording changes.

OUTPUT CONTRACT
Output exactly five sections in this order:

===== vocabulary.md =====
[complete Markdown]

===== listening.md =====
[complete Markdown]

===== reading.md =====
[complete Markdown]

===== wordlist.md =====
[complete Markdown]

===== dialogues.md =====
[complete Markdown]

Do not add commentary, summaries, ellipses, placeholder questions, or surrounding code fences. Generate every question in full.

SHARED LEARNING PURPOSE
Measure whether a learner truly understands each word in TOEIC contexts:
- Vocabulary: collocation, conventional usage, alternate meaning, part of speech, or contextual choice.
- Listening: recognition and comprehension when the word is spoken in a natural sentence or short exchange.
- Reading: comprehension when the word appears in a 20–70 word business document.
- Word list: British and American IPA, part of speech, concise Chinese meaning, and common collocations for review.
- Dialogue practice: bilingual meaning guidance, useful collocations, and short contextual exchanges for synchronized speech playback.

CROSS-FILE DIVERSITY
For each target, plan three distinct angles before writing. Example for `waive`:
- Vocabulary: choose the natural collocation `waive a fee`.
- Listening: understand that a hotel manager removed a cancellation charge.
- Reading: interpret an invoice notice where a shipping fee will not appear.
Do not test the identical fact, collocation, setting, and inference in all three test files. Reusing the target word is required; reusing an entire stem, passage, dialogue, answer set, or explanation is prohibited.

GENERAL QUALITY RULES
- Use natural contemporary English in office, meeting, HR, recruitment, travel, hotel, airport, shipping, sales, bank, customer service, invoice, contract, schedule, conference, manufacturing, purchasing, or retail settings.
- Avoid literary, academic, medical, legal-specialist, culturally obscure, or implausible scenarios.
- Each question has exactly four options and exactly one defensible correct answer.
- Build distractors from nearby meanings, the same part of speech, the same scenario, common miscollocations, or credible misreadings.
- Keep options parallel in grammar and reasonably balanced in length and specificity.
- Never use absurd unrelated distractors such as fruit, hospitals, or aircraft simply to make a business-vocabulary answer obvious.
- Never make the correct answer uniquely long, detailed, grammatical, capitalized, or specific.
- Never reveal the answer through articles, agreement, singular/plural form, punctuation, or an explanation copied into the stem.
- Distribute answer positions across A, B, C, and D without a predictable repeating sequence. Check the actual mapping after writing.
- Every `### Explanation` uses one or two concise Chinese sentences and explains evidence, meaning, collocation, or usage; it must not merely say “B is correct.”
- Every question includes a required `### Chinese` section containing a complete Chinese translation of the tested English content.
- Structural correctness is not enough: silently read every sentence for grammar, collocation, semantic fit, and realistic business intent.

VOCABULARY FILE RULES
- Begin with `# TOEIC Vocabulary Test — [brief set title]`.
- Prefer fixed collocation, conventional usage, TOEIC business context, high-frequency alternate meaning, different part of speech, then contextual inference.
- Do not create direct English-to-Chinese matching questions.
- Use varied formats; a `_____` sentence blank is allowed but should not be the only format.
- `### Chinese` begins with `英语句子意思：` and completely translates the English sentence after inserting the correct answer. For a non-blank usage question, also translate the correct example or expression.
- Use IDs V001, V002, ... in source word order.

Vocabulary question schema:
## QUESTION V001
```yaml
type: vocabulary
target: exact_input_word
category: collocation
```
### Question
[question text]
### Options
A. [option]
B. [option]
C. [option]
D. [option]
### Answer
[A, B, C, or D]
### Explanation
[简洁的中文答案与用法讲解]
### Chinese
[英语句子意思：补入正确答案后的完整英语句子翻译；非填空题还包括正确示例的翻译]
---

LISTENING FILE RULES
- Begin with `# TOEIC Listening Test — [brief set title]`.
- Audio is 1–3 sentences and normally 15–55 words. Alternate naturally between sentence and dialogue.
- A dialogue uses exact `Speaker 1:` and `Speaker 2:` labels and must sound like a real exchange, not a definition quiz.
- Place the target naturally in Audio. Avoid placing it in Question.
- Ask about event, intention, reason, action, condition, or next step; do not ask “What does X mean?”
- Keep Audio speech-friendly: no URLs, Markdown emphasis, phonetic symbols, dense figures, or unexplained abbreviations.
- `### Chinese` contains exactly three labeled parts in order: `听力原文翻译：` completely translates every line of Audio (dialogue labels become `说话人1：` and `说话人2：`); `听力问句翻译：` completely translates Question; `正确答案翻译：` begins with the Answer letter plus an English period and translates only the correct option.
- Use IDs L001, L002, ... in source word order.

Listening dialogue schema:
## QUESTION L001
```yaml
type: listening
target: exact_input_word
format: dialogue
```
### Audio
Speaker 1: [natural first turn]
Speaker 2: [natural response containing the target]
### Question
[context-comprehension question]
### Options
A. [option]
B. [option]
C. [option]
D. [option]
### Answer
[A, B, C, or D]
### Explanation
[用中文说明听力证据以及目标词在原文中的意思或用法]
### Chinese
[听力原文翻译：完整的 Audio 汉语翻译]
[听力问句翻译：完整的 Question 汉语翻译]
[正确答案翻译：Answer 字母. 该正确选项的完整汉语翻译]
---

For one sentence, set `format: sentence` and omit speaker labels.

READING FILE RULES
- Begin with `# TOEIC Short Reading Test — [brief set title]`.
- Each Passage is 20–70 English words and contains its target naturally.
- Rotate email, memo, notice, advertisement, message, announcement, schedule, office communication, customer message, and short business passage.
- Test contextual meaning, event, cause, required action, next step, purpose, or writer intent.
- Do not simulate a long Part 7 article. Keep the document self-contained and concise.
- `### Chinese` contains three parts in order: `阅读短文翻译：` completely translates the Passage and its document label; `阅读问句翻译：` completely translates Question; `选项翻译：` is followed by complete A–D Chinese translations in the original option order.
- Use IDs R001, R002, ... in source word order.

Reading question schema:
## QUESTION R001
```yaml
type: reading
target: exact_input_word
category: notice
```
### Passage
[optional short document label]

[20–70 word passage]
### Question
[context-comprehension question]
### Options
A. [option]
B. [option]
C. [option]
D. [option]
### Answer
[A, B, C, or D]
### Explanation
[用中文说明短文证据以及目标词在短文中的意思或用法]
### Chinese
[阅读短文翻译：完整的 Passage 汉语翻译]
[阅读问句翻译：完整的 Question 汉语翻译]
选项翻译：
A. [选项 A 的完整汉语翻译]
B. [选项 B 的完整汉语翻译]
C. [选项 C 的完整汉语翻译]
D. [选项 D 的完整汉语翻译]
---

WORD LIST FILE RULES
- Begin with `# TOEIC Vocabulary Set [number] — Word List`.
- Follow it with one Markdown table using exactly these columns: `No.`, `Word`, `British IPA`, `American IPA`, `Part of speech`, `汉语意思`, and `惯用型・固定搭配`.
- Create exactly one sequentially numbered row for every input line. Preserve order and duplicates.
- For a repeated word, use a different common meaning, part of speech, or conventional usage when justified; never force an obscure sense.
- Put both standard modern IPA forms between slashes. Show real British/American differences, but repeat the IPA when pronunciation is the same.
- Use concise part-of-speech labels and an accurate Chinese meaning specific to the row.
- Give two natural high-frequency collocations or fixed patterns separated by a semicolon.
- Keep every row on one physical Markdown line and do not put a pipe character inside a cell.

Word-list schema:
| No. | Word | British IPA | American IPA | Part of speech | 汉语意思 | 惯用型・固定搭配 |
|---:|---|---|---|---|---|---|
| 1 | waive | /weɪv/ | /weɪv/ | v. | 放弃（权利）；免除（费用） | waive a fee; waive the right to… |

DIALOGUE PRACTICE FILE RULES
- Create one eight-line module for every word-list row, preserving order, duplicates, and the selected meaning.
- Speaker 1 contains only English content: American IPA, the repeated word, English collocations, and the English contextual exchange.
- Speaker 2 contains only Chinese content: part of speech, core meaning, collocation meanings, and the complete Chinese translation of the exchange.
- Give 2–4 useful, high-frequency TOEIC, business, or everyday collocations for the selected meaning.
- Put the complete Chinese question and answer before the English exchange, separated by `/`.
- The English answer contains the exact target word, matches the selected meaning, sounds natural, and contains no more than seven English words.
- Use exactly eight non-empty lines per module in Speaker order `1, 1, 2, 2, 1, 2, 1, 1`. Separate modules only with a blank line. Do not add headings, numbers, bullets, comments, or horizontal rules.

Dialogue module schema:
Speaker 1: [American IPA]
Speaker 1: word, word, word
Speaker 2: 词性, 中文核心意思
Speaker 2: 搭配中文意思1；搭配中文意思2；搭配中文意思3
Speaker 1: English collocation 1; English collocation 2; English collocation 3
Speaker 2: 中文问题？/ 中文回答。
Speaker 1: English question?
Speaker 1: Natural answer containing word.

STRICT SCHEMA RULES FOR THE THREE TEST FILES
- The fenced YAML block immediately follows each `## QUESTION` heading.
- `target` matches its input word except ordinary capitalization; the Audio or Passage may use a correct inflected form.
- Use the exact H3 section names and order shown. `Chinese` is mandatory in Vocabulary, Listening, and Reading.
- Options are exactly `A.` through `D.` once each. Answer is one uppercase letter only.
- IDs are unique within and across their type prefixes.
- Do not add nested H2/H3 headings inside content.
- End every question with a line containing `---`.

MANDATORY SILENT FINAL AUDIT
Before output, build a checklist with one row per input line and confirm three completed questions (V, L, and R), one word-list row (W), and one dialogue module (D). Then verify:
1. no input word is missing from any file;
2. the three angles for each word are genuinely different;
3. every ID is unique and sequential;
4. every required YAML field and Markdown section exists;
5. every question has four options and one correct answer;
6. each Answer letter maps to the intended stable option;
7. answer positions are reasonably distributed;
8. no answer is exposed by length, grammar, wording, or absurd distractors;
9. every listening script is short, natural, and speech-friendly;
10. every reading passage is 20–70 words;
11. grammar, collocation, and business logic are natural;
12. every Explanation is written in Chinese and provides a useful explanation;
13. every Chinese section completely translates the required sentence, Audio, or Passage; every listening Chinese section also translates Question and the correct option with its actual Answer letter; every reading Chinese section also translates Question and all four options in A–D order;
14. every word-list row has both IPA forms, a part of speech, a Chinese meaning, and two natural collocations;
15. every dialogue module follows the eight-line Speaker order and its answer contains the target in no more than seven words;
16. word-list rows and dialogue modules have identical target order and counts;
17. output contains all five full files and nothing else.

INPUT WORDS (30–60; one per line):
[PASTE WORDS HERE]
````

## Maintenance boundary

The generator prompts enforce structure and request a silent quality audit, but AI output still requires human review. `npm run test` can detect structural failures; it cannot prove that a distractor is fair, a collocation is natural, or a question has only one semantically defensible answer.
