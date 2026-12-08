window.relayTiming = Object.freeze({
    roundMs: 60000,
    countdownMs: 3000,
    feedbackMs: 180,
    cueLifetime(elapsed) {
        const progress = Math.min(1, Math.max(0, elapsed / this.roundMs));
        return Math.round(1500 - 800 * progress);
    }
});
