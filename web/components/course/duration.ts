export function duration(minutes: number) {
  if (minutes < 60) return minutes + " min";
  const remainder = minutes % 60;
  return Math.floor(minutes / 60) + " h" + (remainder ? " " + remainder + " min" : "");
}
