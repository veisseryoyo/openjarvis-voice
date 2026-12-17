import json, socketserver, sys
from http.server import BaseHTTPRequestHandler
class Proxy(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def respond(self, code, body=b'', media='application/json'):
        self.send_response(code); self.send_header('API-Version','1.49'); self.send_header('Content-Type',media); self.send_header('Content-Length',str(len(body))); self.end_headers()
        if self.command!='HEAD': self.wfile.write(body)
    def do_HEAD(self): self.respond(200,b'OK','text/plain')
    def do_GET(self):
        print(self.command,self.path,flush=True)
        if self.path.endswith('/version'): self.respond(200,json.dumps({'ApiVersion':'1.49','MinAPIVersion':'1.24','Os':'linux','Arch':'amd64','Version':'28.5.0'}).encode()); return
        if self.path.endswith('_ping'): self.respond(200,b'OK','text/plain'); return
        if '/images/' in self.path: self.respond(404,b'{"message":"no such image in fixture"}'); return
        self.respond(200,b'[]')
    def do_POST(self):
        print(self.command,self.path,flush=True)
        if '/images/create' in self.path and 'ollama' in self.path: self.respond(200,b'{"status":"fixture image pull"}\n'); return
        self.respond(403,b'{"message":"unexpected fixture mutation"}')
with socketserver.UnixStreamServer(sys.argv[1],Proxy) as server:
    Proxy.address_string=lambda self:'local'
    server.serve_forever()
