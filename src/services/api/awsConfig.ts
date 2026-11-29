/**
 * AWS Architecture Configuration
 * In development / hackathon demonstration mode, DRISHTI uses simulated service providers.
 * In production, setting `VITE_USE_AWS_BACKEND=true` routes requests to actual
 * API Gateway endpoints, Cognito authentication, and S3 pre-signed upload URLs.
 */

export interface AWSConfig {
  region: string;
  cognito: {
    userPoolId: string;
    userPoolWebClientId: string;
    identityPoolId: string;
  };
  apiGateway: {
    baseUrl: string;
    incidentsEndpoint: string;
    routingEndpoint: string;
    weatherEndpoint: string;
    analyticsEndpoint: string;
  };
  s3: {
    evidenceBucket: string;
    region: string;
  };
  sns: {
    alertsTopicArn: string;
  };
  bedrock: {
    modelId: string; // e.g., 'anthropic.claude-3-5-sonnet-20241022-v2:0'
    inferenceProfileArn?: string;
  };
  useMockBackend: boolean;
}

export const AWS_CONFIG: AWSConfig = {
  region: import.meta.env.VITE_AWS_REGION || 'ap-south-1', // Mumbai Region default
  cognito: {
    userPoolId: import.meta.env.VITE_AWS_COGNITO_USER_POOL_ID || 'ap-south-1_DRISHTIDemo',
    userPoolWebClientId: import.meta.env.VITE_AWS_COGNITO_CLIENT_ID || 'demo-client-id-drishti',
    identityPoolId: import.meta.env.VITE_AWS_COGNITO_IDENTITY_POOL_ID || 'ap-south-1:demo-identity-pool'
  },
  apiGateway: {
    baseUrl: import.meta.env.VITE_API_GATEWAY_URL || import.meta.env.VITE_API_BASE_URL || '/api',
    incidentsEndpoint: '/incidents',
    routingEndpoint: '/routes/evaluate',
    weatherEndpoint: '/weather/telemetry',
    analyticsEndpoint: '/analytics/overview'
  },
  s3: {
    evidenceBucket: import.meta.env.VITE_S3_EVIDENCE_BUCKET || 'drishti-emergency-evidence-mumbai-ap-south-1',
    region: 'ap-south-1'
  },
  sns: {
    alertsTopicArn: import.meta.env.VITE_SNS_TOPIC_ARN || 'arn:aws:sns:ap-south-1:123456789012:drishti-high-priority-flood-alerts'
  },
  bedrock: {
    modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
  },
  useMockBackend: import.meta.env.VITE_USE_AWS_BACKEND !== 'true'
};
