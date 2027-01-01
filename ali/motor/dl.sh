i=$1; n=$2; ls src/$n.* >/dev/null 2>&1 && exit
timeout 1500 yt-dlp --no-warnings -q -N 4 -f 'b[height<=720]/bv*[height<=720]+ba/b' -o "src/$n.%(ext)s" "https://www.dailymotion.com/video/$i" 2>&1 | tail -1 | cut -c1-160; echo "$n $(ls -la src/$n.* 2>/dev/null | awk '{print $5}')"
