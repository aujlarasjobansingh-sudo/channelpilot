#!/bin/sh
# sec.sh "<seconds…>" <cols> <tile> [width] : stills of the arena film at these times
sh stills.sh $(python3 -c "import sys;print(','.join(str(round(float(t)*24,2)) for t in sys.argv[1].split()))" "$1") $2 $3 $4
