"""A foreground, one-screening viewer. Keep reconnect credentials out of stdout."""
import json,os,socket,sys,threading,time
path='state/guest.sock'
session=key=None
def send(data):
    s.sendall((json.dumps(data,ensure_ascii=False)+'\n').encode())
def reply():
    for line in sys.stdin:
        try:send(json.loads(line))
        except (ValueError,OSError):print('Reply failed',flush=True)
threading.Thread(target=reply,daemon=True).start()
deadline=time.monotonic()+10
while True:
    try:
        with socket.socket(socket.AF_UNIX) as s:
            s.connect(path)
            with s.makefile() as stream:
                for line in stream:
                    obj=json.loads(line)
                    if obj.get('type')=='resume_required':
                        if not key:sys.exit('Seat reserved')
                        send(dict(type='resume',session=session,key=key));continue
                    if obj.get('type')=='waiting' and key:sys.exit('Screening closed')
                    if obj.get('type')=='start':session,key=obj['session'],obj.pop('key')
                    if obj.get('type')=='end':key=None
                    print(json.dumps(obj,ensure_ascii=False),flush=True)
                    deadline=time.monotonic()+90
    except OSError:pass
    if not key or time.monotonic()>deadline:break
    time.sleep(1)
