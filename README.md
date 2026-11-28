# Study Exam App

Daily practice exams that run in your web browser. No account, no install, no server. The AI tutor is optional.

| Version | What it is | Web address ending |
| --- | --- | --- |
| [`security-plus/`](security-plus/) | A 34-day CompTIA Security+ (SY0-701) study plan with 255 practice questions | `/security-plus/` |
| [`any-test/`](any-test/) | A template for any class or exam, using your own questions | `/any-test/` |

The live website address is the GitHub Pages address of this repository, followed by the ending above. In your own copy it looks like `https://YOUR-NAME.github.io/study-exam-app/`.

Scores and notes are saved only in your own browser. Clearing your browser data erases them.

## Use the Security+ version

1. Open the live site. The first day you open it is Day 1.
2. Press **start exam**. Every answer comes with an explanation.
3. Three days are timed practice exams (90 questions, 90 minutes).
4. To start over from today, use **restart plan from today** at the bottom of the page.

## Use the any-test version

1. Open the live site.
2. Type your test name or subject and the number of days (1 to 365). A detailed name gives better questions, for example "High school biology: cells and genetics".
3. Add questions about that subject, in one of three ways:
   - **Get them from Claude (no key):** needs a Claude account. A new tab opens with the request filled in and copied. Send it, copy the whole reply, paste it into the app and press **use pasted questions**.
   - **Write them here (API key):** connect a key (see below). The app writes the questions for you. This uses your API credit.
   - **Load your own file:** pick a `.json` question file.
4. Press **start studying**.

Questions are saved in your browser under the test name, so each test keeps its own. AI-written questions can contain mistakes, so check anything that looks wrong against your class material.

The plan covers your topics in order, adds mixed review if there are spare days, and ends with a timed practice exam.

To try it without writing anything, load [`any-test/security-plus-example.json`](any-test/security-plus-example.json).

## Optional AI tutor (Claude)

Both versions have an **ask** button in the corner. The tutor is optional, and the app works fully without it. It is hidden during timed exams.

**With a Claude account (no setup):** type a question and press **open in Claude**. A new tab opens on claude.ai with your question and the current quiz question filled in. It is also copied, in case you need to paste it.

**Chat inside the app (API key):**

1. Create a key at https://console.anthropic.com. An API key is a password that lets a program use your account. API use is billed separately from a Claude subscription, so set a spending limit.
2. Press **ask**, open **chat right here with an API key**, paste the key and press **connect**.
3. Pick a model. Press **disconnect** to remove the key.

Your key is kept only in your browser (until you close the tab, unless you tick **Remember on this device**) and is sent only to Anthropic. Anything else published on the same website address could read it, so only use copies you trust. Never put a key in the code or in this repository.

The questions you ask the tutor, and the current quiz question, are sent to Anthropic.

## Make your own question file

A question file is a plain text file ending in `.json`. JSON is a simple way to write lists that a program can read.
Copy [`any-test/sample-questions.json`](any-test/sample-questions.json) (5 examples) and edit it.

```json
{
  "questions": [
    {
      "topic": "Math",
      "question": "What is 15% of 80?",
      "answer": "12",
      "why": "10% is 8 and 5% is 4, so 15% is 12.",
      "wrong": [
        { "answer": "15", "why": "15 is the percentage, not the result." },
        { "answer": "8", "why": "That is only 10%." }
      ],
      "keyIdea": "Split percentages into easy parts."
    }
  ]
}
```

| Field | Needed? | Meaning |
| --- | --- | --- |
| `question` | Yes | The question text |
| `answer` | Yes | The correct answer |
| `wrong` | Yes | 1 to 7 wrong answers. Each can be `{ "answer": "...", "why": "..." }` or just `"text"` |
| `why` | No | Why the answer is right |
| `keyIdea` | No | A short thing to remember |
| `topic` | No | Groups questions into days and shows your weak spots |

Rules that avoid most mistakes:

- Put text inside straight double quotes (`"like this"`), not curly quotes.
- Put a comma between items, but **not** after the last one.
- To use a double quote inside text, write `\"`.
- You do not need to shuffle answers. The app does that.

If something is wrong, the app tells you which question and field to fix.

**To publish your own copy:** fork this repository, replace `any-test/questions.json` (it ships empty) with your file, and turn on GitHub Pages in the repository settings. Your questions then load for everyone who visits.

## Run it on your computer

The Security+ version works by double-clicking `security-plus/index.html`.
For the any-test version, either load your file with the button, or run this in the project folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

## About the questions

The questions were written for this project, based on the topics in the public SY0-701 exam objectives. They are not real exam questions. Do not add real exam questions (sometimes called "brain dumps") to this project.

This project is not affiliated with or endorsed by CompTIA. CompTIA and Security+ are trademarks of CompTIA.

## License

[MIT](LICENSE): the code and questions are free to use, copy, change and share.

The pictures in the `img/` folders are **not** covered by the MIT license. They may belong to others (for example, product photos and logos), so replace them with your own before reusing this project.
