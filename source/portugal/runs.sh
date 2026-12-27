#!/bin/bash
# runs.sh "scn:faults:seed ..." [plan|base|q] – all in parallel (4 at a time)
for x in $1; do echo $x; done | xargs -P 4 -I{} bash -c 'IFS=: read a b c <<< "{}"; timeout ${TL:-100} node msim.js $a $b $c '"$2"' > out_$a$b$c.txt 2>&1'
for x in $1; do IFS=: read a b c <<< "$x"; cut -c1-${CW:-900} out_$a$b$c.txt; echo; done
