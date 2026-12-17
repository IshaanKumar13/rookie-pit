"use client";
import { useEffect, useState } from "react";
// Integrate an ideal differential drive for a short interval. All dimensions here are examples.
function trace(left: number, right: number) {
  let x = 110,
    y = 95,
    yaw = 0;
  return Array.from({ length: 81 }, () => {
    const pose = { x, y, yaw };
    yaw += ((right - left) * 0.02) / 0.6;
    x += 1.1 * (left + right) * Math.cos(yaw);
    y -= 1.1 * (left + right) * Math.sin(yaw);
    return pose;
  });
}
export default function DrivePlot({ left, right }: { left: number; right: number }) {
  const [frame, set] = useState(0),
    [replay, restart] = useState(0);
  const poses = trace(left, Math.max(-1, Math.min(1, right)));
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(80);
      return;
    }
    let id = 0;
    const start = performance.now();
    function draw(now: number) {
      const i = Math.min(80, Math.max(0, Math.floor((now - start) / 20)));
      set(i);
      if (i < 80) id = requestAnimationFrame(draw);
    }
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [left, right, replay]);
  const p = poses[frame];
  return (
    <div>
      <svg
        viewBox="0 0 340 190"
        role="img"
        aria-label={"Differential drive path for left " + left + " and right " + right}
      >
        <rect width="340" height="190" fill="var(--canvas)" />
        <path stroke="var(--strong)" d="M110 0V190M0 95H340" strokeDasharray="4 4" />
        <polyline
          points={poses
            .slice(0, frame + 1)
            .map((v) => v.x + "," + v.y)
            .join(" ")}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2"
        />
        <g transform={"translate(" + p.x + "," + p.y + ") rotate(" + (-p.yaw * 180) / Math.PI + ")"}>
          <rect x="-16" y="-15" width="32" height="30" fill="var(--primary)" />
          <path d="M-14 -16H14 M-14 16H14" stroke="var(--ink)" strokeWidth="5" />
          <path fill="white" d="M9 0L-5 -8v16Z" />
        </g>
      </svg>
      <button onClick={() => restart(replay + 1)}>Replay drive</button>
      <p>
        Ideal tank drive · {left.toFixed(2)} left / {right.toFixed(2)} right ·{" "}
        {Math.round((p.yaw * 180) / Math.PI)}° turn
      </p>
      <small>Simulated 0.60 m track. Full duty gives 1 m/s. No slip or coasting.</small>
    </div>
  );
}
