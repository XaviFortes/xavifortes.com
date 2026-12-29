# Publish the minute and aggregate measurements only. Empty intervals are unknown.
{
  minute[NR] = $1
  ok[NR] = ($2 >= 0)
  if (ok[NR]) {
    passed++
    total += $2
  }
}
END {
  if (!NR) exit 1
  # Twelve five-minute windows, oldest to newest, anchored to this sample.
  for (i=1; i<=NR; i++) {
    bucket = 11 - int((minute[NR]-minute[i])/5)
    counts[bucket]++
    successes[bucket] += ok[i]
  }
  mean = passed ? 50 * int(total * 20 / passed + 0.5) : "null"
  printf "{\"minute\":%d,\"samples\":%d,\"passed\":%d,\"meanMs\":%s,\"history\":[", minute[NR], NR, passed, mean
  for (i=0; i<12; i++) {
    rate = counts[i] ? int(100 * successes[i] / counts[i] + 0.5) : "null"
    printf "%s%s", (i ? "," : ""), rate
  }
  print "]}"
}
