import unittest

from main import DoorController, Event, State, TraceRecord


class DoorControllerTests(unittest.TestCase):
    def setUp(self):
        self.door = DoorController()

    def advance(self, *events):
        for event in events:
            self.door.trigger(event)

    def closing(self):
        self.advance('PERSON_DETECTED', 'OPEN_LIMIT', 'HOLD_TIMEOUT')

    def test_01_initial_state(self):
        self.assertEqual(self.door.state, State.CLOSED)

    def test_02_initial_output(self):
        self.assertEqual(self.door.output, ('STOP', 'CLOSED'))

    def test_03_person_detected(self):
        self.door.trigger(Event.PERSON_DETECTED)
        self.assertEqual(self.door.state, State.OPENING)

    def test_04_open_limit(self):
        self.advance('PERSON_DETECTED', 'OPEN_LIMIT')
        self.assertEqual(self.door.state, State.OPEN)

    def test_05_timeout(self):
        self.closing()
        self.assertEqual(self.door.state, State.CLOSING)

    def test_06_normal_cycle(self):
        self.closing()
        self.door.trigger('CLOSE_LIMIT')
        self.assertEqual(self.door.state, State.CLOSED)

    def test_07_obstruction(self):
        self.closing()
        self.assertEqual(self.door.trigger('OBSTRUCTION'), ('OPEN_DIRECTION', 'MOVING'))
        self.assertEqual(self.door.state, State.OPENING)
        self.door.trigger('OPEN_LIMIT')
        self.assertEqual(self.door.state, State.OPEN)

    def test_08_presence_while_closing(self):
        self.closing()
        self.door.trigger('PERSON_DETECTED')
        self.assertEqual(self.door.state, State.OPENING)

    def test_09_person_clear(self):
        self.assertEqual(self.door.trigger('PERSON_CLEAR'), ('STOP', 'CLOSED'))

    def test_10_trace(self):
        self.door.trigger('PERSON_DETECTED')
        self.assertEqual(self.door.trace, [TraceRecord(
            State.CLOSED, Event.PERSON_DETECTED, State.OPENING,
            ('OPEN_DIRECTION', 'MOVING'))])

    def test_11_all_pairs_and_moore_outputs(self):
        # Independent, complete oracle: columns follow Event enumeration order.
        expected = {
            State.CLOSED: ['OPENING', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED'],
            State.OPENING: ['OPENING', 'OPENING', 'OPEN', 'OPENING', 'OPENING', 'OPENING', 'OPENING'],
            State.OPEN: ['OPEN', 'OPEN', 'OPEN', 'OPEN', 'CLOSING', 'OPEN', 'OPEN'],
            State.CLOSING: ['OPENING', 'CLOSING', 'CLOSING', 'CLOSED', 'CLOSING', 'OPENING', 'CLOSING'],
        }
        paths = {State.CLOSED: [], State.OPENING: ['PERSON_DETECTED'],
                 State.OPEN: ['PERSON_DETECTED', 'OPEN_LIMIT'],
                 State.CLOSING: ['PERSON_DETECTED', 'OPEN_LIMIT', 'HOLD_TIMEOUT']}
        outputs = {'CLOSED': ('STOP', 'CLOSED'), 'OPENING': ('OPEN_DIRECTION', 'MOVING'),
                   'OPEN': ('STOP', 'OPEN'), 'CLOSING': ('CLOSE_DIRECTION', 'MOVING')}
        for state, row in expected.items():
            for event, destination in zip(Event, row):
                with self.subTest(state=state, event=event):
                    door = DoorController()
                    for step in paths[state]:
                        door.trigger(step)
                    result = door.trigger(event)
                    self.assertEqual(door.state.value, destination)
                    self.assertEqual(result, outputs[destination])

    def test_12_invalid_event_is_atomic(self):
        for value in ['UNKNOWN', '', None, 12, []]:
            with self.subTest(value=value):
                with self.assertRaises(ValueError):
                    self.door.trigger(value)
                self.assertEqual(self.door.state, State.CLOSED)
                self.assertEqual(self.door.trace, [])


if __name__ == '__main__':
    unittest.main()
