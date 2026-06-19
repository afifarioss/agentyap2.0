import { CircuitBreakerState, EngagementMetrics, HIPDelegation } from "./types";

export class CircuitBreaker {
  private state: CircuitBreakerState;
  private metrics: EngagementMetrics;
  private config: HIPDelegation["message"]["circuitBreaker"];
  private maxTier: number;

  constructor(
    delegation: HIPDelegation["message"],
    initialMetrics: EngagementMetrics
  ) {
    this.config = delegation.circuitBreaker;
    this.maxTier = delegation.maxAutonomyTier;
    this.metrics = initialMetrics;
    this.state = {
      status: "active",
      triggeredAt: null,
      cooldownUntil: null,
      triggerReason: null,
      triggerHistory: [],
    };
  }

  canPost(requestedTier: number): { allowed: boolean; reason?: string } {
    if (this.state.status === "triggered") {
      return { allowed: false, reason: `Circuit breaker active: ${this.state.triggerReason}` };
    }

    if (this.state.status === "cooldown") {
      const now = Date.now() / 1000;
      if (this.state.cooldownUntil && now < this.state.cooldownUntil) {
        const remaining = Math.ceil(this.state.cooldownUntil - now);
        return { allowed: false, reason: `Cooldown active: ${remaining}s remaining` };
      }
      this.state.status = "active";
    }

    const engagementDrop = this.metrics.baselineEngagementRate > 0
      ? this.metrics.currentEngagementRate / this.metrics.baselineEngagementRate
      : 1;

    if (engagementDrop < this.config.minEngagementRate) {
      this.trigger("Engagement rate dropped below threshold", requestedTier);
      return { allowed: false, reason: `Engagement dropped to ${(engagementDrop * 100).toFixed(1)}%` };
    }

    if (this.metrics.negativeSentimentRatio > this.config.maxNegativeSentiment) {
      this.trigger("Negative sentiment exceeded threshold", requestedTier);
      return { allowed: false, reason: `Negative sentiment: ${(this.metrics.negativeSentimentRatio * 100).toFixed(1)}%` };
    }

    if (this.metrics.postsLastHour >= this.config.maxPostsPerHour) {
      return { allowed: false, reason: `Rate limit: ${this.metrics.postsLastHour}/${this.config.maxPostsPerHour} posts/hour` };
    }

    if (requestedTier > this.maxTier) {
      return { allowed: false, reason: `Tier ${requestedTier} exceeds delegated max tier ${this.maxTier}` };
    }

    return { allowed: true };
  }

  private trigger(reason: string, tierAtTrigger: number): void {
    const now = Math.floor(Date.now() / 1000);
    this.state.status = "triggered";
    this.state.triggeredAt = now;
    this.state.triggerReason = reason;

    this.state.triggerHistory.push({
      at: now,
      reason,
      tierAtTrigger,
      metrics: { ...this.metrics },
    });

    setTimeout(() => {
      this.state.status = "cooldown";
      this.state.cooldownUntil = now + this.config.cooldownSeconds;
    }, 0);

    console.error(`[CircuitBreaker] TRIGGERED: ${reason}`);
  }

  humanReset(): void {
    this.state.status = "active";
    this.state.triggeredAt = null;
    this.state.cooldownUntil = null;
    this.state.triggerReason = null;
    console.log("[CircuitBreaker] Human reset. System active.");
  }

  updateMetrics(newMetrics: EngagementMetrics): void {
    this.metrics = newMetrics;
  }

  getState(): CircuitBreakerState {
    return { ...this.state };
  }

  getMetrics(): EngagementMetrics {
    return { ...this.metrics };
  }
}
