export interface HIPDelegation {
  domain: {
    name: "HybridIdentityProtocol";
    version: "1";
    chainId: 8453;
    verifyingContract: `0x${string}`;
  };
  message: {
    humanAddress: `0x${string}`;
    agentAddress: `0x${string}`;
    maxAutonomyTier: 1 | 2 | 3 | 4;
    dailyLimits: {
      tier1_humanOnly: number;
      tier2_humanApproval: number;
      tier3_stagedAuto: number;
      tier4_fullAuto: number;
    };
    contentPolicy: {
      allowedTopics: string[];
      forbiddenTopics: string[];
      toneProfile: "professional" | "casual" | "educational" | "custom";
      customToneRules?: string;
    };
    circuitBreaker: {
      minEngagementRate: number;
      maxNegativeSentiment: number;
      maxPostsPerHour: number;
      cooldownSeconds: number;
    };
    validFrom: number;
    validUntil: number;
    revocable: boolean;
    attestationUID?: `0x${string}`;
    signature: `0x${string}`;
  };
}

export interface AgentYapMarker {
  version: "1.0.0";
  contentHash: `0x${string}`;
  tier: 1 | 2 | 3 | 4;
  agentAddress: `0x${string}`;
  humanAddress: `0x${string}`;
  delegationUID: `0x${string}`;
  generatedAt: number;
  confidenceScore: number;
  sentimentAtPost: {
    label: "positive" | "neutral" | "negative";
    score: number;
  };
  markerPrefix: "🟦 AgentYap:";
}

export interface CircuitBreakerState {
  status: "active" | "triggered" | "cooldown" | "disabled";
  triggeredAt: number | null;
  cooldownUntil: number | null;
  triggerReason: string | null;
  triggerHistory: Array<{
    at: number;
    reason: string;
    tierAtTrigger: number;
    metrics: EngagementMetrics;
  }>;
}

export interface EngagementMetrics {
  baselineEngagementRate: number;
  currentEngagementRate: number;
  negativeSentimentRatio: number;
  postsLastHour: number;
  avgEngagement24h: number;
}
0

