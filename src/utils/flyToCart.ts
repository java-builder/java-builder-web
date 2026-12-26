interface Point {
  x: number;
  y: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
}

function quadBezier(p0: Point, p1: Point, p2: Point, t: number): Point {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

/**
 * Launches a glowing comet-streak light trail along a smooth parabolic curve
 * from the clicked button to the header cart icon, bursting with micro-sparks on impact.
 */
export function launchCartStreak(
  sourceEl: HTMLElement | null | undefined,
  onImpact: () => void
) {
  if (typeof window === "undefined") {
    onImpact();
    return;
  }

  const prefersReducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const targetEl = document.querySelector<HTMLElement>(
    '[data-cart-target="true"]'
  );

  if (prefersReducedMotion || !sourceEl || !targetEl) {
    onImpact();
    return;
  }

  const startRect = sourceEl.getBoundingClientRect();
  const endRect = targetEl.getBoundingClientRect();

  const p0: Point = {
    x: startRect.left + startRect.width / 2,
    y: startRect.top + startRect.height / 2,
  };
  const p2: Point = {
    x: endRect.left + endRect.width / 2,
    y: endRect.top + endRect.height / 2,
  };

  // Control point creates a graceful upward/sideways arc toward the cart
  const dx = p2.x - p0.x;
  const dy = p2.y - p0.y;
  const distance = Math.hypot(dx, dy);
  const arcLift = Math.min(180, Math.max(85, distance * 0.28));
  const p1: Point = {
    x: p0.x + dx * 0.35,
    y: Math.min(p0.y, p2.y) - arcLift,
  };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "9999",
  });
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    onImpact();
    return;
  }
  ctx.scale(dpr, dpr);

  const flightDuration = 540; // ms for the light streak flight
  const burstDuration = 280; // ms for impact ring + sparks fade-out
  const startTime = performance.now();

  const trail: Point[] = [];
  const sparks: Spark[] = [];
  let impacted = false;

  const spawnBurst = (origin: Point) => {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 1.8 + Math.random() * 2.4;
      sparks.push({
        x: origin.x,
        y: origin.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8 + Math.random() * 1.6,
        alpha: 1,
        decay: 0.045 + Math.random() * 0.025,
      });
    }
  };

  const render = (now: number) => {
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (elapsed < flightDuration) {
      const rawT = Math.min(1, elapsed / flightDuration);
      const t = easeOutQuart(rawT);
      const head = quadBezier(p0, p1, p2, t);

      trail.push(head);
      if (trail.length > 22) {
        trail.shift();
      }

      // Emit subtle trailing embers
      if (Math.random() < 0.55 && trail.length > 2) {
        sparks.push({
          x: head.x + (Math.random() - 0.5) * 4,
          y: head.y + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8 + 0.35,
          size: 1.1 + Math.random() * 1.2,
          alpha: 0.85,
          decay: 0.06,
        });
      }

      // Draw tapered glowing comet tail
      if (trail.length >= 2) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trail.length; i++) {
          const ratio = i / trail.length;
          const prev = trail[i - 1];
          const curr = trail[i];

          // Outer orange glow streak
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(255, 90, 31, ${ratio * 0.55})`;
          ctx.lineWidth = ratio * 9;
          ctx.stroke();

          // Inner bright white-amber core
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(255, 226, 196, ${ratio * 0.95})`;
          ctx.lineWidth = ratio * 3.2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw bright comet head
      ctx.save();
      const grad = ctx.createRadialGradient(head.x, head.y, 0.5, head.x, head.y, 11);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.35, "rgba(255, 145, 77, 0.95)");
      grad.addColorStop(0.7, "rgba(255, 90, 31, 0.45)");
      grad.addColorStop(1, "rgba(255, 90, 31, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      if (!impacted) {
        impacted = true;
        spawnBurst(p2);
        onImpact();
      }

      const burstProgress = Math.min(1, (elapsed - flightDuration) / burstDuration);

      // Subtle expanding impact shockwave ring around cart icon
      if (burstProgress < 1) {
        const ringRadius = 8 + burstProgress * 22;
        const ringAlpha = (1 - burstProgress) * 0.65;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p2.x, p2.y, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 90, 31, ${ringAlpha})`;
        ctx.lineWidth = 2.2 * (1 - burstProgress * 0.5);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Update & draw sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.95;
      s.vy *= 0.95;
      s.alpha -= s.decay;

      if (s.alpha <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.fillStyle = `rgba(255, 130, 60, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (elapsed < flightDuration + burstDuration || sparks.length > 0) {
      requestAnimationFrame(render);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(render);
}
