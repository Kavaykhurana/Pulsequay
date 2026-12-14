# Pulsequay

A 30-second reaction game for the [Cloud9 × JetBrains Event Mini Game category](https://cloud9.devpost.com/rules). Each visitor faces the same 60 pulses across three accelerating sections. Silent visual cues work in a noisy hall. A device best gives the next player a score to beat without collecting names.

## Play offline

Open `index.html` in a modern desktop or mobile browser. Keep `pulse.js` and `arena.css` beside it. No install, account, connection or build step is required. For a web demo serve these three files from one static directory.

1. Tap **Start round** or press Enter.
2. As a pulse crosses the white line, tap the corresponding pad or press A (left), S (center) or D (right). The first pulse arrives on the left after 1.5 seconds.
3. Check your breakdown and select **Play again** to pass the device. Only the best score is saved in local storage under `pulsequay.best`. Storage restrictions may limit the record to the open page.

A hit within 65 ms earns 150 points. Within 160 ms, early and late hits earn 75. Each previous consecutive hit adds 5 points up to a 50-point bonus. A missed pulse breaks the streak. An off-beat press also costs up to 50 points. The maximum is 11,725.

## Verify

Run `node test.js` with Node.js 18+ to check every pulse, the maximum score, timing boundaries, duplicate input and timeout. For a manual smoke test, leave a round idle and expect 60 misses, then replay and hit A on the first crossing. Check the timer resets and that a new best survives refresh when browser storage is available.

## Development record

JetBrains IntelliJ IDEA formatted the game logic, browser markup, stylesheet and test together. The formatter expanded the compact source into readable blocks. The same scoring checks passed before and after formatting. The command below runs from this directory on macOS.

```sh
"/Applications/IntelliJ IDEA.app/Contents/bin/format.sh" -allowDefaults index.html pulse.js arena.css test.js
node test.js
```

Recorded output with local paths shortened and the IDE configuration isolated in a temporary workspace directory.

```text
IntelliJ IDEA 2026.2.1, build IU-262.9437.185 Formatter
Formatting index.html...OK
Formatting pulse.js...OK
Formatting arena.css...OK
Formatting test.js...OK

4 file(s) scanned.
4 file(s) formatted.
60 pulses, timing boundaries, duplicate hits, timeout and scoring passed
```

OpenAI Codex assisted with concept development, implementation, tests and documentation. The JetBrains contribution was the IntelliJ IDEA formatter. The pulse chart and CSS graphics are original. No external game assets, GRID data, AI service at runtime or third-party packages are used. Released under the [MIT License](LICENSE).
