# Automatic Door Controller — complete UI edition

An educational Python implementation of Adarsh Bhardwaj's **Automatic Door
Controller Using Moore Finite State Machine** report, with an interactive browser UI.

**Start with `py main.py` on Windows, or `python3 main.py` on macOS/Linux.**
Only Python 3.9+ and a modern browser are required. No pip packages or Internet
connection are needed. `main.py` contains the entire application, including its UI.
It works even when copied into a folder by itself.

## Windows quick start

1. Install Python from https://www.python.org/downloads/ if needed.
2. Extract the ZIP fully; do not run files while they are still inside the ZIP.
3. Open the extracted `AUTO` folder.
4. Double-click `START_WINDOWS.bat`, or open Command Prompt in that folder and run:

   ```bat
   py main.py
   ```

5. The default browser should open automatically. If it does not, type
   `http://127.0.0.1:8000` into your browser.
6. Keep the terminal open. Stop the application with Ctrl+C.

See **START_HERE.md** for detailed instructions and troubleshooting.

## What's included

```text
AUTO/
  main.py                    Complete controller, local server, and embedded UI
  START_WINDOWS.bat          Windows launcher
  START_HERE.md              Step-by-step startup guide
  README.md                  Model and developer documentation
  src/
    __init__.py
    door_controller.py       Compatibility import / text demo
    web.py                   Compatibility launcher
  tests/
    test_door_controller.py  12 controller tests
    test_web.py              7 real HTTP integration tests
```

## UI

- Sliding-door illustration, current state, motor command, and status indicator.
- All seven symbolic event buttons, including informational/self-loop events.
- Normal cycle and obstruction demos that play each event in order.
- Transition trace showing every event, including self-loops.
- New simulation starts at CLOSED with an empty trace.
- Responsive layout with keyboard focus indicators and reduced-motion support.

The animation illustrates the current mode. It does not detect an end limit or
emit a timer event. Demonstration delays belong to the UI's example event playback,
not to the core automaton. Refreshing the page starts a fresh simulation; separate
browser tabs maintain independent histories. There is no permanent storage.
The API accepts at most 1000 events per simulation; use New simulation to clear it.

## Report model

M = (Q, Σ, Δ, δ, λ, q₀), with initial state CLOSED.

| State | Motor command | Indicator |
| --- | --- | --- |
| CLOSED | STOP | CLOSED |
| OPENING | OPEN_DIRECTION | MOVING |
| OPEN | STOP | OPEN |
| CLOSING | CLOSE_DIRECTION | MOVING |

Σ = {PERSON_DETECTED, PERSON_CLEAR, OPEN_LIMIT, CLOSE_LIMIT, HOLD_TIMEOUT,
OBSTRUCTION, RESET}.

| Current state | Event | Next state |
| --- | --- | --- |
| CLOSED | PERSON_DETECTED | OPENING |
| OPENING | OPEN_LIMIT | OPEN |
| OPEN | HOLD_TIMEOUT | CLOSING |
| CLOSING | CLOSE_LIMIT | CLOSED |
| CLOSING | PERSON_DETECTED | OPENING |
| CLOSING | OBSTRUCTION | OPENING |

Every unlisted valid state/event pair is a self-loop. RESET does not force a
moving door to CLOSED. PERSON_CLEAR does not trigger closing. This follows Table
4.4's six state-changing transitions; the report's complexity section mentioning
eight explicit mappings adds no behavior. Outputs depend only on the current state.

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPENING: PERSON_DETECTED
    OPENING --> OPEN: OPEN_LIMIT
    OPEN --> CLOSING: HOLD_TIMEOUT
    CLOSING --> CLOSED: CLOSE_LIMIT
    CLOSING --> OPENING: PERSON_DETECTED / OBSTRUCTION
```

## Development and verification

```sh
python main.py --no-browser --port 8000
python main.py --demo
python -m unittest discover -s tests -v
```

Use `py` on Windows or `python3` on macOS/Linux in place of `python` when needed.
Expected test result: **19 tests, OK**, including all 28 state/event pairs and real
HTTP requests. The app binds only to 127.0.0.1. It serves the UI at GET `/` and
replays a browser's history at POST `/simulate`, for example:

```json
{"events": ["PERSON_DETECTED", "OPEN_LIMIT", "HOLD_TIMEOUT", "OBSTRUCTION"]}
```

The result is OPENING with output OPEN_DIRECTION / MOVING. Invalid inputs produce
HTTP 400. Core events are validated before state changes; rejected events never
enter the trace. Each event requires expected O(1) time; n trace entries use O(n)
space. The stateless UI API replays n events in O(n) per request.

The browser UI was functionally tested in headless Chromium on Linux. Windows
launcher instructions are supplied, but no Windows machine was available here.

## Scope

This is an educational simulation of the report, not software for driving physical
door hardware. Physical sensors, real hold timers, and industrial fault handling
are outside the model.
