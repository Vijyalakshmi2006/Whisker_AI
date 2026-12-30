from pathlib import Path
import hashlib, urllib.request, os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

os.chdir(Path(__file__).resolve().parent)
digests = {
    "metadata.json": "ba2f0506f9ace9fa2397e3c2d3b6f008a2a7f6f78f3ce1adc06abd0abde6b02e",
    "tm.min.js": "5884abc35431a9f828568f9916fc79a3a4e54c7cccb930458f0eb4b2160bd0c5",
    "model.json": "54be38078674a8840f88d146ac97ce5327c0247e88355045d4a0cb5a15278fe3",
    "model.weights.bin": "ff0a5ae8e510d3aa35155dd11831e2aee7b4d90c8f20706b9c3e19cf15fd5677",
    "tf.min.js": "300dfae273d20b4046f46a06d735688f03675a807561e9bcb5f664eb2f3d2831",
}
urls = {
    "tf.min.js": "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js",
    "tm.min.js": "https://cdn.jsdelivr.net/npm/@teachablemachine/image@0.8.5/dist/teachablemachine-image.min.js",
}
Path("assets").mkdir(exist_ok=True)
for name, digest in digests.items():
    p = Path("assets") / name
    if p.exists() and hashlib.sha256(p.read_bytes()).hexdigest() == digest:
        continue
    data = urllib.request.urlopen(
        urls.get(
            name, "https://teachablemachine.withgoogle.com/models/4Jr3xtfHU/" + name
        ),
        timeout=90,
    ).read()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError("Source changed. Check upstream version: " + name)
    p.write_bytes(data)


import sys
if "--prepare" in sys.argv:
    sys.exit(0)

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] not in [
            "/",
            "/index.html",
            "/script.js",
            "/style.css",
        ] + ["/assets/" + n for n in digests]:
            return self.send_error(404)
        super().do_GET()

    do_HEAD = do_GET


print("Open http://127.0.0.1:5010")
ThreadingHTTPServer(("127.0.0.1", 5010), Handler).serve_forever()
