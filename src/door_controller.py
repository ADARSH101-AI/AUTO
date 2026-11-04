"""Compatibility entry point; the complete implementation is in main.py."""
import json
import sys
from pathlib import Path

if __package__ in (None, ''):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from main import DoorController, Event, State, TraceRecord, OUTPUTS, TRANSITIONS, simulate

if __name__ == '__main__':
    print(json.dumps(simulate(['PERSON_DETECTED', 'OPEN_LIMIT',
                              'HOLD_TIMEOUT', 'CLOSE_LIMIT']), indent=2))
