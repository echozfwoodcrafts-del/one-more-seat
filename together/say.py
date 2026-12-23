#!/usr/bin/python3
from pathlib import Path
import argparse,socket,os,json,sys
args=argparse.ArgumentParser()
args.add_argument('--read')
args.add_argument('--id',default=os.environ.get('CINEMA_ID','latest'))
args.add_argument('text',nargs='?')
args.add_argument('action',choices=['say','review','pick','quotes'],default='say',nargs='?')
args.add_argument('other',nargs='?')
a=args.parse_args()
if not a.read and not a.text:args.error('请输入要说的话')
client=socket.socket(socket.AF_UNIX)
client.settimeout(6)
client.connect(os.environ.get('CINEMA_SOCKET','state/partner.sock'))
client.sendall((json.dumps(vars(a))+'\n').encode())
result=json.loads(client.makefile().readline())
if result.get('error'):sys.exit(result['error'])
print(json.dumps(result,ensure_ascii=False))
