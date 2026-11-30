#!/bin/sh
# Each thread's wakeups and CPU time over N seconds (default 10), read from schedstat.
# Usage: sh measure.sh [seconds]   (one device attached, the app running)
N=${1:-10}
PID=$(adb shell pidof com.example.rnaarepro | tr -d '\r')
snap() {
  adb shell "for t in /proc/$PID/task/*; do echo \$(basename \$t) \$(tr ' ' _ < \$t/comm) \$(cat \$t/schedstat); done" | sort
}
snap > /tmp/rnaa_a.txt
sleep "$N"
snap > /tmp/rnaa_b.txt
join /tmp/rnaa_a.txt /tmp/rnaa_b.txt | awk -v n="$N" '{
  wakeups = $9 - $5; ns = $7 - $3
  if (wakeups > 0) printf "%-7s %-16s %6.0f wakeups/s  %5.2f%% of a core\n", $1, $2, wakeups / n, ns / 1e7 / n
}' | sort -k3 -nr
