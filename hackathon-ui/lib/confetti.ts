import confetti from "canvas-confetti";

/**
 * Trigger a celebratory confetti burst animation
 * Uses vibrant neon colors (pink, cyan, lime) with a focused spread
 * Duration: ~2 seconds with 50 particles
 */
export function celebrateVote(): void {
  const count = 50;
  const defaults = {
    origin: { y: 0.7 },
    zIndex: 9999,
  };

  // Neon color palette
  const colors = [
    "#FF10F0", // Neon pink
    "#00FFFF", // Neon cyan
    "#BFFF00", // Neon lime
    "#FF1493", // Deep pink
    "#00CED1", // Dark turquoise
    "#ADFF2F", // Green yellow
  ];

  // Fire confetti with specified parameters
  confetti({
    ...defaults,
    particleCount: count,
    spread: 70,
    startVelocity: 30,
    decay: 0.92,
    scalar: 1.2,
    colors: colors,
    ticks: 200, // Controls how long particles stay visible (~2 seconds)
    gravity: 1,
    drift: 0,
    shapes: ["circle", "square"],
    disableForReducedMotion: true, // Respect user preferences
  });

  // Add a second burst slightly delayed for more impact
  setTimeout(() => {
    confetti({
      ...defaults,
      particleCount: Math.floor(count / 2),
      spread: 50,
      startVelocity: 25,
      decay: 0.94,
      scalar: 0.9,
      colors: colors,
      ticks: 150,
      gravity: 1.2,
      disableForReducedMotion: true,
    });
  }, 150);
}
