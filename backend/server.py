"""
COA Lab #3 Project - Backend Server
Creating your own library + 1-bit ALU implementation
Muhammad Muzamil Qamar | FA23-BCS-287 | Section C

Run:  python server.py
Then open in browser:  http://localhost:8000

Only Python standard library is used (no pip install needed).
- Serves the frontend (../frontend)
- REST API for ALU / Pre-Lab calculation, truth table, tests
- SQLite database (history.db) saves every calculation
"""
import json
import os
import sqlite3
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

from alu_logic import (alu1bit, prelab_circuit, safety_controller, truth_table,
                       run_all_tests, COMPONENTS_INFO)

BASE = os.path.dirname(os.path.abspath(__file__))
FRONTEND = os.path.join(BASE, "..", "frontend")
VHDL_DIRS = [os.path.join(BASE, "..", "vhdl-alu"),
             os.path.join(BASE, "..", "vhdl-prelab-circuit1")]
DB_PATH = os.path.join(BASE, "history.db")
PORT = 8000


def init_db():
    con = sqlite3.connect(DB_PATH)
    con.execute("""CREATE TABLE IF NOT EXISTS calculations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT,
        type TEXT,
        inputs TEXT,
        outputs TEXT
    )""")
    con.commit()
    con.close()


def save_history(kind, inputs, outputs):
    con = sqlite3.connect(DB_PATH)
    con.execute(
        "INSERT INTO calculations (created_at, type, inputs, outputs) VALUES (?, ?, ?, ?)",
        (datetime.now().strftime("%Y-%m-%d %H:%M:%S"), kind,
         json.dumps(inputs), json.dumps(outputs)))
    con.commit()
    con.close()


def get_history(limit=10):
    con = sqlite3.connect(DB_PATH)
    cur = con.execute(
        "SELECT id, created_at, type, inputs, outputs FROM calculations "
        "ORDER BY id DESC LIMIT ?", (limit,))
    rows = [{"id": r[0], "created_at": r[1], "type": r[2],
             "inputs": json.loads(r[3]), "outputs": json.loads(r[4])}
            for r in cur.fetchall()]
    con.close()
    return rows


def bit(value, name):
    """Validate that a value is a single bit (0 or 1)."""
    if value not in (0, 1, "0", "1", True, False):
        raise ValueError(f"{name} must be 0 or 1")
    return int(value)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print(f"[{self.command}] {self.path}")

    def send_json(self, data, status=200):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, path, content_type):
        if not os.path.isfile(path):
            self.send_json({"error": "File not found"}, 404)
            return
        with open(path, "rb") as f:
            body = f.read()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length else b"{}"
        return json.loads(raw.decode() or "{}")

    # ---------------- GET ----------------
    def do_GET(self):
        parsed = urlparse(self.path)
        path, qs = parsed.path, parse_qs(parsed.query)

        if path in ("/", "/index.html"):
            self.send_file(os.path.join(FRONTEND, "index.html"),
                           "text/html; charset=utf-8")
        elif path == "/machine.webp":
            self.send_file(os.path.join(FRONTEND, "machine.webp"), "image/webp")
        elif path == "/styles.css":
            self.send_file(os.path.join(FRONTEND, "styles.css"), "text/css")
        elif path == "/app.js":
            self.send_file(os.path.join(FRONTEND, "app.js"),
                           "application/javascript")
        elif path == "/api/health":
            self.send_json({"status": "ok", "backend": "Python (stdlib)",
                            "database": "SQLite (history.db)",
                            "project": "COA Lab #3 - Own Library + 1-bit ALU",
                            "student": "Muhammad Muzamil Qamar",
                            "registration": "FA23-BCS-287"})
        elif path == "/api/components":
            self.send_json({"components": COMPONENTS_INFO})
        elif path == "/api/truth-table":
            self.send_json({"rows": truth_table()})
        elif path == "/api/test-all":
            self.send_json(run_all_tests())
        elif path == "/api/history":
            limit = int(qs.get("limit", ["10"])[0])
            self.send_json({"history": get_history(limit)})
        elif path == "/api/vhdl":
            name = os.path.basename(qs.get("file", [""])[0])
            which = qs.get("dir", [""])[0]
            folders = ([VHDL_DIRS[0]] if which == "alu" else
                       [VHDL_DIRS[1]] if which == "prelab" else VHDL_DIRS)
            for folder in folders:
                candidate = os.path.join(folder, name)
                if name.endswith(".vhd") and os.path.isfile(candidate):
                    with open(candidate, encoding="utf-8") as f:
                        self.send_json({"file": name, "code": f.read()})
                    return
            self.send_json({"error": "VHDL file not found"}, 404)
        else:
            self.send_json({"error": "Not found"}, 404)

    # ---------------- POST ----------------
    def do_POST(self):
        path = urlparse(self.path).path
        try:
            data = self.read_json()
            if path == "/api/alu":
                result = alu1bit(bit(data.get("in1"), "in1"),
                                 bit(data.get("in2"), "in2"),
                                 bit(data.get("c_in"), "c_in"),
                                 bit(data.get("s1"), "s1"),
                                 bit(data.get("s0"), "s0"))
                save_history("ALU", result["inputs"],
                             {"operation": result["operation"],
                              "result_x": result["result_x"],
                              "c_out_y": result["c_out_y"]})
                self.send_json(result)
            elif path == "/api/safety":
                result = safety_controller(
                    bit(data.get("guard_closed"), "guard_closed"),
                    bit(data.get("operator_ready"), "operator_ready"),
                    bit(data.get("supervisor_clear"), "supervisor_clear"),
                    bit(data.get("s1"), "s1"),
                    bit(data.get("s0"), "s0"))
                save_history("SAFETY", result["sensors"],
                             {"mode": result["operation"],
                              "status": result["machine_status"],
                              "result_x": result["result_x"],
                              "c_out_y": result["c_out_y"]})
                self.send_json(result)
            elif path == "/api/prelab":
                result = prelab_circuit(bit(data.get("a"), "a"),
                                        bit(data.get("b"), "b"),
                                        bit(data.get("c"), "c"),
                                        bit(data.get("d"), "d"))
                save_history("PRELAB", result["inputs"],
                             {"x": result["x"], "y": result["y"]})
                self.send_json(result)
            elif path == "/api/test-all":
                self.send_json(run_all_tests())
            elif path == "/api/history/clear":
                con = sqlite3.connect(DB_PATH)
                con.execute("DELETE FROM calculations")
                con.commit()
                con.close()
                self.send_json({"status": "cleared"})
            else:
                self.send_json({"error": "Not found"}, 404)
        except (ValueError, json.JSONDecodeError) as e:
            self.send_json({"error": str(e)}, 400)


if __name__ == "__main__":
    init_db()
    print("=" * 60)
    print(" COA Lab #3 Project - Own Library + 1-bit ALU")
    print(" Muhammad Muzamil Qamar | FA23-BCS-287 | Section C")
    print(f" Backend running:  http://localhost:{PORT}")
    print(" Press Ctrl+C to stop.")
    print("=" * 60)
    ThreadingHTTPServer(("localhost", PORT), Handler).serve_forever()
