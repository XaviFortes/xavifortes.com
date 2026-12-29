# The only public output is a minute bucket and aggregate numbers.
$2 >= 0 {
  passed++
  total += $2
}
END {
  if (!NR) exit 1
  # Round successful request durations to 50 ms.
  mean = passed ? 50 * int(total * 20 / passed + 0.5) : "null"
  printf "{\"minute\":%d,\"samples\":%d,\"passed\":%d,\"meanMs\":%s}\n", $1, NR, passed, mean
}
