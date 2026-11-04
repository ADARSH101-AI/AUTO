"""Functional checks against a real local HTTP server."""
import json
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from main import Handler


class WebTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        cls.worker = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.worker.start()
        cls.url = f'http://127.0.0.1:{cls.server.server_port}'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.worker.join(timeout=3)

    def post(self, data):
        request = Request(self.url + '/simulate', data=json.dumps(data).encode(),
                          headers={'Content-Type': 'application/json'})
        return urlopen(request, timeout=5)

    def test_page_includes_ui_without_external_assets(self):
        with urlopen(self.url, timeout=5) as response:
            page = response.read().decode()
            self.assertEqual(response.status, 200)
            for text in ['Event controls', 'Door visualization', 'Transition trace',
                         'Obstruction demo', 'New simulation']:
                self.assertIn(text, page)
            self.assertNotIn('<script src=', page)
            self.assertNotIn('<link rel="stylesheet"', page)

    def test_full_normal_cycle(self):
        with self.post({'events': ['PERSON_DETECTED', 'OPEN_LIMIT',
                                  'HOLD_TIMEOUT', 'CLOSE_LIMIT']}) as response:
            result = json.load(response)
        self.assertEqual(result['state'], 'CLOSED')
        self.assertEqual(result['output'], ['STOP', 'CLOSED'])
        self.assertEqual([r[2] for r in result['trace']],
                         ['OPENING', 'OPEN', 'CLOSING', 'CLOSED'])

    def test_obstruction_and_reset_semantics(self):
        with self.post({'events': ['PERSON_DETECTED', 'OPEN_LIMIT',
                                  'HOLD_TIMEOUT', 'OBSTRUCTION', 'RESET']}) as response:
            result = json.load(response)
        self.assertEqual(result['state'], 'OPENING')
        self.assertEqual(result['output'], ['OPEN_DIRECTION', 'MOVING'])

    def test_fresh_request_does_not_inherit_another_session(self):
        with self.post({'events': ['PERSON_DETECTED']}) as response:
            self.assertEqual(json.load(response)['state'], 'OPENING')
        with self.post({'events': []}) as response:
            self.assertEqual(json.load(response)['state'], 'CLOSED')

    def test_bad_requests_rejected_and_server_recovers(self):
        for data in [{'events': ['UNKNOWN']}, {'events': None}, {}, [],
                     {'events': 'RESET'}, {'events': ['RESET'] * 1001}]:
            with self.subTest(data_type=type(data)):
                with self.assertRaises(HTTPError) as raised:
                    self.post(data)
                self.assertEqual(raised.exception.code, 400)
                self.assertIn('error', json.load(raised.exception))
        with self.post({'events': []}) as response:
            self.assertEqual(response.status, 200)

    def test_malformed_json(self):
        request = Request(self.url + '/simulate', data=b'{bad json')
        with self.assertRaises(HTTPError) as raised:
            urlopen(request, timeout=5)
        self.assertEqual(raised.exception.code, 400)

    def test_unknown_path_not_served(self):
        with self.assertRaises(HTTPError) as raised:
            urlopen(self.url + '/main.py', timeout=5)
        self.assertEqual(raised.exception.code, 404)


if __name__ == '__main__':
    unittest.main()
