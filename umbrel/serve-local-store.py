#!/usr/bin/env python3
"""Serve one prepared bare community store over read-only Git HTTP on loopback."""
import argparse
from http.server import BaseHTTPRequestHandler, HTTPServer
import os
from pathlib import Path
import re
import signal
import subprocess
from urllib.parse import urlsplit


class ReadOnlyGit(BaseHTTPRequestHandler):
    timeout = 10

    def log_message(self, *_):
        pass

    def respond(self, status):
        self.send_response(status)
        self.send_header('Content-Length', '0')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()

    def handle_git(self, method):
        if self.headers.get('Host') != f'127.0.0.1:{self.server.server_port}':
            self.respond(421)
            return
        url = urlsplit(self.path)
        if url.scheme or url.netloc or url.fragment:
            self.respond(404)
            return
        info = method == 'GET' and url.path == '/store.git/info/refs' and url.query == 'service=git-upload-pack'
        upload = method == 'POST' and url.path == '/store.git/git-upload-pack' and not url.query
        if not info and not upload:
            self.respond(404)
            return
        body = b''
        if upload:
            if self.headers.get('Content-Type', '').split(';')[0] != 'application/x-git-upload-pack-request':
                self.respond(415)
                return
            length = self.headers.get('Content-Length', '')
            if not re.fullmatch(r'[1-9][0-9]{0,6}', length) or int(length) > 2_000_000:
                self.respond(413)
                return
            self.connection.settimeout(10)
            try:
                body = self.rfile.read(int(length))
            except OSError:
                self.respond(400)
                return
            if len(body) != int(length):
                self.respond(400)
                return
        repo = self.server.repo
        env = {
            'PATH': os.environ.get('PATH', '/usr/bin:/bin'),
            'GIT_PROJECT_ROOT': str(repo.parent), 'GIT_HTTP_EXPORT_ALL': '1',
            'PATH_INFO': f'/{repo.name}/' + ('info/refs' if info else 'git-upload-pack'),
            'QUERY_STRING': 'service=git-upload-pack' if info else '',
            'REQUEST_METHOD': method, 'REMOTE_ADDR': '127.0.0.1',
            'CONTENT_TYPE': 'application/x-git-upload-pack-request' if upload else '',
            'CONTENT_LENGTH': str(len(body)),
        }
        if self.headers.get('Git-Protocol') in ('version=1', 'version=2'):
            env['GIT_PROTOCOL'] = self.headers['Git-Protocol']
        try:
            completed = subprocess.run(['git', 'http-backend'], env=env, input=body,
                                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True, timeout=15)
            headers, data = completed.stdout.split(b'\r\n\r\n', 1)
        except (OSError, subprocess.SubprocessError, ValueError):
            self.respond(502)
            return
        target_type = b'application/x-git-upload-pack-advertisement' if info else b'application/x-git-upload-pack-result'
        if b'Content-Type: ' + target_type not in headers.split(b'\r\n'):
            self.respond(404)
            return
        self.send_response(200)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Type', target_type.decode('ascii'))
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        self.handle_git('GET')

    def do_POST(self):
        self.handle_git('POST')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bare_repo', type=Path)
    parser.add_argument('--port', type=int, default=8921)
    args = parser.parse_args()
    repo = args.bare_repo.resolve()
    if not 1024 <= args.port <= 65535 or not re.fullmatch(r'[A-Za-z0-9._-]+\.git', repo.name) or not repo.is_dir():
        parser.error('Use a dedicated bare .git repository and a non-privileged port.')
    probe = subprocess.run(['git', f'--git-dir={repo}', 'rev-parse', '--is-bare-repository'], stdout=subprocess.PIPE)
    if probe.returncode or probe.stdout.strip() != b'true':
        parser.error('Repository must be bare.')
    def stop(_signum, _frame):
        raise KeyboardInterrupt
    signal.signal(signal.SIGTERM, stop)
    with HTTPServer(('127.0.0.1', args.port), ReadOnlyGit) as server:
        server.repo = repo
        print(f'http://127.0.0.1:{server.server_port}/store.git', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            return


if __name__ == '__main__':
    main()
