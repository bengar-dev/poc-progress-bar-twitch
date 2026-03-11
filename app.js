const BAR_LENGTH = 10;
const TICK_INTERVAL = 100;

function getProgressDuration() {
  const saved = localStorage.getItem("progressDuration");
  return saved ? parseInt(saved, 10) : 600;
}

function buildBar(percent) {
  const filled = Math.round((percent / 100) * BAR_LENGTH);
  const empty = BAR_LENGTH - filled;
  return "[" + "=".repeat(filled) + "-".repeat(empty) + "]";
}

function startProgress() {
  const statusEl = document.getElementById("status");
  const barEl = document.getElementById("progress-bar");
  const percentEl = document.getElementById("progress-percent");

  const totalDurationMs = getProgressDuration() * 1000;

  let currentPercent = 0;
  let elapsed = 0;

  // Generate random speed multipliers for chunks of time
  // This creates the non-linear acceleration/deceleration effect
  const segmentCount = 20;
  const segments = [];
  let rawTotal = 0;

  for (let i = 0; i < segmentCount; i++) {
    const weight = 0.3 + Math.random() * 1.7;
    segments.push(weight);
    rawTotal += weight;
  }

  // Normalize so segments represent the share of 100% each segment covers
  const segmentPercents = segments.map((w) => (w / rawTotal) * 100);

  // Each segment covers an equal slice of time
  const segmentDurationMs = totalDurationMs / segmentCount;

  function getExpectedPercent(elapsedMs) {
    if (elapsedMs >= totalDurationMs) return 100;

    let accumulated = 0;
    const segmentIndex = Math.min(
      Math.floor(elapsedMs / segmentDurationMs),
      segmentCount - 1,
    );

    for (let i = 0; i < segmentIndex; i++) {
      accumulated += segmentPercents[i];
    }

    const progressInSegment =
      (elapsedMs - segmentIndex * segmentDurationMs) / segmentDurationMs;
    accumulated += segmentPercents[segmentIndex] * progressInSegment;

    return Math.min(accumulated, 100);
  }

  function update() {
    elapsed += TICK_INTERVAL;

    const target = getExpectedPercent(elapsed);

    // Smooth towards target
    currentPercent += (target - currentPercent) * 0.3;
    currentPercent = Math.min(currentPercent, 100);

    const displayPercent = Math.round(currentPercent);

    barEl.textContent = buildBar(displayPercent);
    percentEl.textContent = displayPercent + "%";

    if (displayPercent >= 100) {
      barEl.textContent = buildBar(100);
      percentEl.textContent = "100%";
      statusEl.innerHTML = "Compilation terminée";
      statusEl.classList.add("done");
      return;
    }

    setTimeout(update, TICK_INTERVAL);
  }

  // Initial render
  barEl.textContent = buildBar(0);
  percentEl.textContent = "0%";

  setTimeout(update, TICK_INTERVAL);
}

startProgress();
