ls src | grep -v part | sed 's/\.[^.]*$//' | grep -v -E "^(mx2|rio|kin3|prince|nvhof|draft|jones|leg|x)$" | tac | while read n; do [ -s cen/$n.json ] || echo $n; done | xargs -P 2 -L 1 python3 cen.py
echo FIM
