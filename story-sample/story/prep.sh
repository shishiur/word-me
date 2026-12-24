#!/bin/bash
# Cut art/ from the painted sheets in src/. Usage: prep.sh check.png [python with opencv]
cd "$(dirname "$0")" && "${2:-python3}" sheets.py src/serv.webp src/press.webp src/lab.webp src/fish9.webp art "$1"
