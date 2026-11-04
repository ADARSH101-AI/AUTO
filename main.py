"""Automatic Door Controller: a self-contained Python Moore FSM and browser UI."""
import argparse
import json
import threading
import webbrowser
from dataclasses import dataclass
from enum import Enum
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class State(str, Enum):
    CLOSED = 'CLOSED'
    OPENING = 'OPENING'
    OPEN = 'OPEN'
    CLOSING = 'CLOSING'


class Event(str, Enum):
    PERSON_DETECTED = 'PERSON_DETECTED'
    PERSON_CLEAR = 'PERSON_CLEAR'
    OPEN_LIMIT = 'OPEN_LIMIT'
    CLOSE_LIMIT = 'CLOSE_LIMIT'
    HOLD_TIMEOUT = 'HOLD_TIMEOUT'
    OBSTRUCTION = 'OBSTRUCTION'
    RESET = 'RESET'


OUTPUTS = {
    State.CLOSED: ('STOP', 'CLOSED'),
    State.OPENING: ('OPEN_DIRECTION', 'MOVING'),
    State.OPEN: ('STOP', 'OPEN'),
    State.CLOSING: ('CLOSE_DIRECTION', 'MOVING'),
}
TRANSITIONS = {
    (State.CLOSED, Event.PERSON_DETECTED): State.OPENING,
    (State.OPENING, Event.OPEN_LIMIT): State.OPEN,
    (State.OPEN, Event.HOLD_TIMEOUT): State.CLOSING,
    (State.CLOSING, Event.CLOSE_LIMIT): State.CLOSED,
    (State.CLOSING, Event.PERSON_DETECTED): State.OPENING,
    (State.CLOSING, Event.OBSTRUCTION): State.OPENING,
}


@dataclass(frozen=True)
class TraceRecord:
    previous_state: State
    event: Event
    next_state: State
    output: tuple[str, str]


class DoorController:
    def __init__(self):
        if set(OUTPUTS) != set(State):
            raise ValueError('Every state must have an output')
        for (state, event), destination in TRANSITIONS.items():
            if not (isinstance(state, State) and isinstance(event, Event)
                    and isinstance(destination, State)):
                raise ValueError('Invalid transition mapping')
        self._state = State.CLOSED
        self.trace = []

    @property
    def state(self):
        return self._state

    @property
    def output(self):
        return OUTPUTS[self.state]

    def trigger(self, event):
        try:
            event = Event(event)
        except (ValueError, TypeError):
            raise ValueError(f'Unknown event: {event!r}') from None
        previous = self.state
        self._state = TRANSITIONS.get((previous, event), previous)
        self.trace.append(TraceRecord(previous, event, self.state, self.output))
        return self.output


def simulate(events):
    if not isinstance(events, list) or len(events) > 1000:
        raise ValueError('Supply a list of at most 1000 events')
    door = DoorController()
    for event in events:
        door.trigger(event)
    return {'state': door.state.value, 'output': door.output, 'trace': [
        [r.previous_state.value, r.event.value, r.next_state.value, *r.output]
        for r in door.trace]}


HTML = r'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AUTO | Automatic Door Controller</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101b22;color:#edf4f5;font:15px system-ui,sans-serif}
main{max-width:1120px;margin:auto;padding:32px 20px}h1{font-size:clamp(26px,4vw,40px);margin:10px 0}
h2{font-size:17px;margin:0 0 18px}p,small{color:#afc2cb;line-height:1.6}
.brand{color:#bbedb0;letter-spacing:4px;font-weight:bold;font-size:13px}.grid{display:grid;grid-template-columns:1.4fr 1fr;gap:20px;margin:25px 0}
.card{background:#1a2a34;border:1px solid #354a57;border-radius:16px;padding:22px;min-width:0}
.scene{height:245px;display:flex;align-items:end;justify-content:center;background:#101c24;border-radius:10px;overflow:hidden}
.frame{position:relative;width:225px;height:220px;border:9px solid #69818d;border-bottom:0;overflow:hidden;background:#091217}
.panel{position:absolute;top:0;width:50%;height:100%;background:linear-gradient(120deg,#89aeb9,#2c4b5d);border:1px solid #b3d3da;transition:transform .7s ease}
.left{left:0}.right{right:0}.frame[data-state=OPENING] .left,.frame[data-state=OPEN] .left{transform:translateX(-94%)}
.frame[data-state=OPENING] .right,.frame[data-state=OPEN] .right{transform:translateX(94%)}
.outputs{display:flex;gap:20px;margin:20px 0;flex-wrap:wrap}.outputs strong{display:block;color:#bbedb0;font:14px monospace;margin-top:6px}
#status{float:right;color:#bbedb0;font:14px monospace}.states{display:flex;gap:8px;flex-wrap:wrap}.states span{padding:7px;border:1px solid #526773;border-radius:6px;font:11px monospace}.states .active{border-color:#bbedb0;color:#bbedb0}
button{font:inherit;cursor:pointer;background:#293f4d;border:1px solid #59717f;color:#edf4f5;border-radius:8px;padding:11px 13px}
button:hover{background:#3b5869}button:focus-visible{outline:2px solid #bbedb0;outline-offset:3px}button:disabled{opacity:.5;cursor:wait}
.controls{display:grid;gap:8px}.controls button{text-align:left;font-size:13px}.controls button[data-event=OBSTRUCTION]{color:#ffc38b;border-color:#b0845c}
.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.actions button{font-size:12px}.primary{background:#bbedb0;color:#152a1a}.primary:hover{background:#d5ffcc}
#message{min-height:26px;color:#bbedb0;font-size:13px}.scroll{overflow:auto;max-height:330px}table{width:100%;border-collapse:collapse;text-align:left;font:12px monospace}
th,td{padding:12px 10px;border-bottom:1px solid #354a57;white-space:nowrap}th{color:#afc2cb}footer{margin-top:22px;font-size:12px;color:#afc2cb}
@media(max-width:700px){.grid{grid-template-columns:1fr}main{padding:20px 12px}.card{padding:18px}}
@media(prefers-reduced-motion:reduce){.panel{transition:none}}
</style></head><body><main>
<div class="brand">AUTO / MOORE FSM LAB</div><h1>Automatic door controller</h1>
<p>Four states. Seven events. Every output is determined by the current state.</p>
<div class="grid"><section class="card"><span id="status">CLOSED</span><h2>Door visualization</h2>
<div class="scene"><div id="door" class="frame" data-state="CLOSED" role="img" aria-label="Door state: CLOSED"><div class="panel left"></div><div class="panel right"></div></div></div>
<small>Illustrative motion. Limit events must be supplied manually.</small>
<div class="outputs"><div><small>MOTOR COMMAND</small><strong id="motor">STOP</strong></div><div><small>INDICATOR</small><strong id="indicator">CLOSED</strong></div></div>
<div class="states"><span class="active">CLOSED</span><span>OPENING</span><span>OPEN</span><span>CLOSING</span></div></section>
<section class="card"><h2>Event controls</h2><div class="controls" id="controls"></div>
<div class="actions"><button class="primary" id="normal">Normal cycle</button><button id="obstruction">Obstruction demo</button><button id="restart">New simulation</button></div>
<p><small>Demos start fresh and play events in order. RESET and PERSON_CLEAR preserve state. New simulation clears the trace.</small></p></section></div>
<p id="message" role="status" aria-live="polite">Ready. Click Person detected to begin.</p>
<section class="card"><h2>Transition trace · <span id="count">0 events</span></h2><div class="scroll"><table>
<thead><tr><th>#</th><th>Previous state</th><th>Event</th><th>Next state</th><th>Motor</th><th>Indicator</th></tr></thead><tbody id="trace"><tr><td>0</td><td>—</td><td>START</td><td>CLOSED</td><td>STOP</td><td>CLOSED</td></tr></tbody>
</table></div></section>
<footer>Adarsh Bhardwaj · Automatic Door Controller Using Moore Finite State Machine.<br>Educational software simulation. No physical sensors, motor, or automatic hold timer.</footer>
<script>
const $ = id => document.getElementById(id);
const inputs = [['PERSON_DETECTED','Person detected'],['PERSON_CLEAR','Person clear'],['OPEN_LIMIT','Open limit reached'],['CLOSE_LIMIT','Close limit reached'],['HOLD_TIMEOUT','Hold timeout'],['OBSTRUCTION','Obstruction detected'],['RESET','Reset event']];
let history = [], busy = false;
function render(data) {
  $('status').textContent = data.state;
  $('motor').textContent = data.output[0]; $('indicator').textContent = data.output[1];
  $('door').dataset.state = data.state;
  $('door').setAttribute('aria-label', 'Door state: ' + data.state);
  document.querySelectorAll('.states span').forEach(s => s.classList.toggle('active', s.textContent === data.state));
  $('trace').replaceChildren();
  const rows = [['—','START','CLOSED','STOP','CLOSED'], ...data.trace];
  rows.forEach((row, index) => {
    const tr = document.createElement('tr');
    [index, ...row].forEach(value => { const td = document.createElement('td'); td.textContent = value; tr.append(td); });
    $('trace').append(tr);
  });
  $('count').textContent = data.trace.length + ' events';
  const last = data.trace[data.trace.length - 1];
  $('message').textContent = last ? (last[0] === last[2] ? last[1] + ': self-loop; remains ' + last[2] : last[1] + ': ' + last[0] + ' → ' + last[2]) : 'Fresh simulation. Click Person detected to begin.';
  const scroll = document.querySelector('.scroll'); scroll.scrollTop = scroll.scrollHeight;
}
async function update(events) {
  const response = await fetch('/simulate', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({events})});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Simulation failed');
  history = [...events]; render(data);
}
async function task(action) {
  if (busy) return;
  busy = true; document.querySelectorAll('button').forEach(b => b.disabled = true);
  try { await action(); }
  catch (error) { $('message').textContent = 'Error: ' + error.message + '. Check that the Python terminal is still running.'; }
  finally { busy = false; document.querySelectorAll('button').forEach(b => b.disabled = false); }
}
for (const [event, label] of inputs) {
  const button = document.createElement('button'); button.textContent = label;
  button.dataset.event = event; button.title = event;
  button.onclick = () => task(() => update([...history, event])); $('controls').append(button);
}
async function demo(events) {
  await update([]);
  for (const event of events) { await new Promise(resolve => setTimeout(resolve, 850)); await update([...history, event]); }
}
$('normal').onclick = () => task(() => demo(['PERSON_DETECTED','OPEN_LIMIT','HOLD_TIMEOUT','CLOSE_LIMIT']));
$('obstruction').onclick = () => task(() => demo(['PERSON_DETECTED','OPEN_LIMIT','HOLD_TIMEOUT','OBSTRUCTION','OPEN_LIMIT']));
$('restart').onclick = () => task(() => update([]));
</script></main></body></html>'''


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, body, content_type='application/json'):
        payload = body.encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', content_type + '; charset=utf-8')
        self.send_header('Content-Length', str(len(payload)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        if self.path == '/':
            self.reply(200, HTML, 'text/html')
        elif self.path == '/favicon.ico':
            self.reply(204, '')
        else:
            self.reply(404, json.dumps({'error': 'Not found'}))

    def do_POST(self):
        if self.path != '/simulate':
            self.reply(404, json.dumps({'error': 'Not found'}))
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= 65536:
                raise ValueError('Invalid request size')
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError('Expected a JSON object')
            result = simulate(data.get('events'))
            self.reply(200, json.dumps(result))
        except (ValueError, TypeError) as error:
            self.reply(400, json.dumps({'error': str(error)}))

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    parser.add_argument('--no-browser', action='store_true')
    parser.add_argument('--demo', action='store_true', help='Print a CLI trace and exit')
    args = parser.parse_args()
    if args.demo:
        print(json.dumps(simulate(['PERSON_DETECTED', 'OPEN_LIMIT',
                                  'HOLD_TIMEOUT', 'CLOSE_LIMIT']), indent=2))
        return 0
    if not 0 <= args.port <= 65535:
        parser.error('Port must be between 0 and 65535')
    try:
        server = ThreadingHTTPServer(('127.0.0.1', args.port), Handler)
    except OSError as error:
        print(f'Cannot start server: {error}\nTry: py main.py --port 8001')
        return 1
    url = f'http://127.0.0.1:{server.server_port}'
    print(f'Automatic Door Controller\nOpen your browser at {url}\n'
          'Keep this terminal open. Press Ctrl+C to stop.', flush=True)
    if not args.no_browser:
        def open_browser():
            try:
                webbrowser.open(url)
            except webbrowser.Error:
                pass
        threading.Thread(target=open_browser, daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nServer stopped.')
    finally:
        server.server_close()
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
