import { BedrockService } from './types';
import { BedrockAIAssessment, IncidentSeverity } from '../../types/incident';

export class MockBedrockService implements BedrockService {
  async analyzeHazardImage(
    _imageUrl: string,
    description: string,
    userReportedSeverity: IncidentSeverity
  ): Promise<BedrockAIAssessment> {
    // Simulate Amazon Bedrock Claude 3.5 Sonnet / Titan Multi-modal Vision API latency
    await new Promise(res => setTimeout(res, 900));

    const severityMap: Record<IncidentSeverity, { depth: number; risk: number; conf: number }> = {
      critical: { depth: 105, risk: 94, conf: 91 },
      high: { depth: 65, risk: 78, conf: 87 },
      medium: { depth: 32, risk: 46, conf: 82 },
      low: { depth: 14, risk: 22, conf: 75 }
    };

    const baseline = severityMap[userReportedSeverity] || severityMap.medium;

    return {
      waterDepthCmEstimated: baseline.depth,
      submersionRiskPercent: baseline.risk,
      confidenceScore: baseline.conf,
      confidenceRationale: `Simulated Bedrock Multi-Modal Analysis: Identified water reflection vectors, tyre hub submersion ratios, and physical road landmarks matching "${description.slice(0, 45)}...".`,
      detectedFeatures: [
        'Standing turbid water layer detected',
        'Partial obstruction of street lane boundary',
        'Road surface specular reflection matches pooled liquid',
        'Pedestrian pathway impassability probability > 70%'
      ],
      disclaimer: 'ESTIMATED BY DRISHTI AI VISION PIPELINE (BEDROCK SIMULATION). Road safety and depth estimates must be verified by on-ground field personnel.'
    };
  }
}

export class AwsBedrockService implements BedrockService {
  async analyzeHazardImage(
    imageUrl: string,
    description: string,
    userReportedSeverity: IncidentSeverity
  ): Promise<BedrockAIAssessment> {
    const res = await fetch(`/api/v1/bedrock/analyze-hazard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl, description, userReportedSeverity })
    });
    return res.json();
  }
}

export const bedrockService: BedrockService = new MockBedrockService();
