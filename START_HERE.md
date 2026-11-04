# Start here — Automatic Door Controller with UI

## Windows (your machine)

### 1. Create a fresh folder

Extract the new ZIP completely. Open the extracted AUTO folder.
Use this new folder rather than mixing files with an older downloaded project.
The new folder must contain main.py and START_WINDOWS.bat.

If you received main.py as code instead of a ZIP, create a new folder, open
Notepad, paste all the supplied code, and choose File → Save As:

- File name: main.py
- Save as type: All Files
- Encoding: UTF-8

Make sure the file is named main.py, not main.py.txt. This one file contains the
full controller and browser UI. The other files are optional for running the app.

### 2. Check Python

Open the folder in File Explorer. Type cmd in the address bar and press Enter.
Run:

```bat
py --version
```

Python 3.9 or newer is required. Your Python 3.14 installation is suitable.
If Python is missing, install it from https://www.python.org/downloads/ and enable
“Add Python to PATH”. Reopen Command Prompt after installation.

### 3. Start

In that same window:

```bat
py main.py
```

Alternatively, when using the ZIP package, double-click START_WINDOWS.bat.
The launcher changes to its own folder automatically and keeps errors visible.

### 4. Open the UI

Your default browser should open automatically. If it doesn't, open your browser
and type:

    http://127.0.0.1:8000

Leave the Python terminal running while you use the UI.

### 5. Demonstrate the project

Click these buttons in order:

1. Person detected — CLOSED → OPENING.
2. Open limit reached — OPENING → OPEN.
3. Hold timeout — OPEN → CLOSING.
4. Close limit reached — CLOSING → CLOSED.

For obstruction handling, repeat steps 1–3 and click Obstruction detected. The
state becomes OPENING. Click Open limit reached to reach OPEN.

Normal cycle and Obstruction demo start fresh and play their events one by one.
Controls are disabled while a demo is running. New simulation clears the trace
and starts at CLOSED. RESET is an FSM event and preserves state, as in the report;
it does not clear the trace. PERSON_CLEAR also preserves state.

The visual animation does not supply limit events or a real hold timer. Use the
buttons yourself outside a demo. Refreshing the page clears its current history.

### 6. Stop

Press Ctrl+C in the terminal. Restart later with py main.py.

## Optional checks

Run the full suite from the extracted project folder:

```bat
py -m unittest discover -s tests -v
```

Expected: 19 tests, OK. If using only main.py, the separate test files are absent;
you can still run its built-in text demonstration:

```bat
py main.py --demo
```

## Troubleshooting

- No module named src.web: this new version starts with py main.py and does not
  need that module. Confirm you are using the new main.py file.
- Can't open file main.py: run dir and confirm your current folder contains it.
- main.py.txt: enable File Explorer → View → Show → File name extensions, then
  rename it to main.py.
- Port 8000 already in use: close the old server with Ctrl+C or run
  `py main.py --port 8001`. Use http://127.0.0.1:8001 in the browser.
- Browser connection refused: the Python process must still be running. Check
  the terminal for errors and use the exact port it prints.
- py is not recognized: try `python main.py` or install Python and reopen cmd.
- To suppress automatic browser opening: `py main.py --no-browser`.
- The browser reports an event limit: click New simulation to clear the history.

## macOS / Linux

Open Terminal in the project folder and run:

```sh
python3 main.py
```

Use `python3 -m unittest discover -s tests -v` for the tests. All app dependencies
are in Python's standard library. No pip installation or Internet is required.
