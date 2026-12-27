#!/bin/bash
# runs.sh "scn:faults:seed ..." [quiet] – all in parallel
for x in $1; do IFS=: read a b c <<< "$x"; timeout 100 node msim.js $a $b $c $2 > out_$a$b$c.txt 2>&1 & done; wait
for x in $1; do IFS=: read a b c <<< "$x"; cut -c1-1800 out_$a$b$c.txt; done
