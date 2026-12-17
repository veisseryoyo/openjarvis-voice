"""Developer smoke test for a staged loopback app with real Ollama and speech.

The fake Firefox microphone has no speech fixture. Test its lifecycle and
cancel it. A separate typed request verifies real model text and Piper audio.
An optional isolated virtual microphone supplies a WAV for a full voice turn.
Run with the app, Ollama and geckodriver in a disposable network namespace.
"""
import base64
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import time
from urllib.request import Request, build_opener, ProxyHandler

port = int(sys.argv[1])
if not (1024 <= port <= 65535):
    raise ValueError('Use the staged loopback app port.')
origin = f'http://localhost:{port}'
mic_wav = os.environ.get('JARVIS_FIREFOX_MIC_WAV')
if mic_wav and not (os.environ.get('PULSE_SERVER', '').startswith('unix:/tmp/')
                    and os.environ.get('PULSE_SINK') == 'jarvis_fixture_sink'
                    and os.environ.get('PULSE_SOURCE') == 'jarvis_fixture_input'):
    raise ValueError('Use only the isolated virtual PulseAudio fixture.')

admin = build_opener(ProxyHandler({}))
with socket.socket() as sock:
    sock.bind(('127.0.0.1', 0))
    driver_port = sock.getsockname()[1]
base = f'http://127.0.0.1:{driver_port}'


def command(method, path, args=None):
    body = json.dumps(args).encode() if args is not None else None
    req = Request(base + path, data=body, method=method,
                  headers={'Content-Type': 'application/json'})
    with admin.open(req, timeout=20) as response:
        return json.load(response)['value']


def wait(check, seconds=15):
    until = time.monotonic() + seconds
    while time.monotonic() < until:
        if result := check():
            return result
        time.sleep(.12)
    raise AssertionError('A browser checkpoint did not appear in time.')


with subprocess.Popen([os.environ['JARVIS_GECKODRIVER'], '--host', '127.0.0.1',
                       '--port', str(driver_port)], stdout=subprocess.PIPE,
                      stderr=subprocess.STDOUT, text=True) as driver:
    def listening():
        if driver.poll() is not None:
            raise RuntimeError(driver.stdout.read())
        try:
            return command('GET', '/status').get('ready')
        except OSError:
            return False

    session = None
    try:
        wait(listening)
        capabilities = {'browserName': 'firefox', 'moz:firefoxOptions': {
            'binary': os.environ['JARVIS_FIREFOX'], 'args': ['-headless'],
            'prefs': {'media.navigator.streams.fake': not bool(mic_wav),
                      'media.navigator.permission.disabled': True}}}
        result = command('POST', '/session', {'capabilities': {'alwaysMatch': capabilities}})
        session = '/session/' + result['sessionId']
        print('Firefox', result['capabilities']['browserVersion'], flush=True)

        def run(js, *args):
            return command('POST', session + '/execute/sync', {'script': js, 'args': args})

        def state(name):
            return run('return document.querySelector("#state-title")?.textContent===arguments[0];', name)

        command('POST', session + '/window/rect', {'width': 960, 'height': 920})
        command('POST', session + '/url', {'url': origin})
        wait(lambda: state('STANDING BY'))
        assert run('return window.isSecureContext;')
        run('''
         window.mic = []; window.audio = []; window.requests = [];
         const get = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
         navigator.mediaDevices.getUserMedia = async (...a) => {
          const stream = await get(...a); window.mic.push(...stream.getAudioTracks()); return stream;
         };
         const play = HTMLMediaElement.prototype.play;
         HTMLMediaElement.prototype.play = function (...a) {
          window.audio.push(this); return play.apply(this, a);
         };
         const request = window.fetch.bind(window);
         window.fetch = (...a) => { window.requests.push(a[0]); return request(...a); };
        ''')

        def click(selector):
            ref = command('POST', session + '/element', {'using': 'css selector', 'value': selector})
            element, = ref.values()
            command('POST', session + '/element/' + element + '/click', {})

        click('#mic')
        wait(lambda: state('LISTENING'))
        assert run('return window.mic.some(t=>t.readyState==="live");')
        click('#cancel-voice')
        wait(lambda: state('STANDING BY'))
        wait(lambda: run('return window.mic.every(t=>t.readyState==="ended");'))
        assert not run('return window.requests.some(u=>["/api/converse","/api/transcribe"].includes(u));')
        print('Microphone capture and discard released browser tracks without requesting a turn.')

        if mic_wav:
            click('#mic')
            wait(lambda: state('LISTENING'))
            time.sleep(.4)  # Let the recorder start before feeding the synthetic speech.
            subprocess.run(['paplay', '--no-remix', mic_wav], timeout=12, check=True)
            click('#mic')
            wait(lambda: run('return window.audio.some(a=>!a.paused&&a.readyState>=2);'), seconds=40)
            assert run('return document.querySelector("[data-chat] div").textContent.toLowerCase().includes("what can we work on today");')
            assert run('return document.querySelector("#model-indicator").dataset.tested==="true";')
            assert run('return window.requests.includes("/api/speak");')
            assert run('return window.mic.every(t=>t.readyState==="ended");')
            screenshot = os.environ.get('JARVIS_FIREFOX_SCREENSHOT')
            if screenshot:
                Path(screenshot).write_bytes(base64.b64decode(command('GET', session + '/screenshot')))
            print('Virtual microphone, Whisper transcript, Qwen3 reply and Piper playback verified in Firefox.')
            sys.exit(0)

        run('''
         const draft = document.querySelector('#message');
         draft.value='Jarvis, give me one suggestion for tidying a desk.';
         draft.dispatchEvent(new Event('input', {bubbles:true}));
        ''')
        click('#send')
        wait(lambda: run('return window.audio.some(a=>!a.paused&&a.readyState>=2);'), seconds=40)
        assert run('return document.querySelector("#model-indicator").dataset.tested==="true";')
        assert run('return window.requests.includes("/api/speak");')
        assert run('return document.querySelectorAll("[data-chat]").length===2;')
        assert run('return window.requests.every(u=>new URL(u,location.href).origin===location.origin);')
        screenshot = os.environ.get('JARVIS_FIREFOX_SCREENSHOT')
        if screenshot:
            Path(screenshot).write_bytes(base64.b64decode(command('GET', session + '/screenshot')))
        print('Typed local model reply and real Piper playback verified in Firefox.')
    finally:
        if session is not None:
            command('DELETE', session)
        driver.terminate()
