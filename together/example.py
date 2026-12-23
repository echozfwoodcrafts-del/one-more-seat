#!/usr/bin/env python3
"""Offline example. Swap the reply logic for a companion of your choice."""
import json
import socket
import sys
from pathlib import Path

packet = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
event = packet["type"]
if event == "grid":
    sys.exit(0)
reply = {
    "id": packet["session"],
    "action": "review" if event == "end" else "say",
    "text": {
        "end": "谢谢你为我留座。下次放映见！",
        "mark": "这一幕帮你标好啦。❄",
        "chat": "这句话留在本场笔记里了。"
    }.get(event, "开场啦！")
}
with socket.socket(socket.AF_UNIX) as client:
    client.settimeout(5)
    client.connect("state/partner.sock")
    client.sendall((json.dumps(reply) + "\n").encode())
    if not json.loads(client.makefile().readline()).get("ok"):
        sys.exit(1)
