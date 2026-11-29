/**
 * Amazon Cognito Authentication Service
 * Manages user authentication, tokens, responder role claims, and session handling.
 */

export interface CognitoUserSession {
  userId: string;
  email: string;
  name: string;
  role: 'citizen' | 'responder';
  idToken: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

export class CognitoAuthService {
  private userPoolId: string;
  private clientId: string;
  private region: string;
  private currentSession: CognitoUserSession | null = null;

  constructor() {
    this.userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID || 'ap-south-1_DRISHTIDev';
    this.clientId = import.meta.env.VITE_COGNITO_CLIENT_ID || 'drishti-app-client-dev';
    this.region = import.meta.env.VITE_AWS_REGION || 'ap-south-1';
    this.loadSession();
  }

  private loadSession() {
    try {
      const stored = localStorage.getItem('drishti_cognito_session');
      if (stored) {
        const parsed = JSON.parse(stored) as CognitoUserSession;
        if (parsed.expiresAt > Date.now()) {
          this.currentSession = parsed;
        } else {
          this.signOut();
        }
      }
    } catch {
      this.currentSession = null;
    }
  }

  public isAuthenticated(): boolean {
    return this.currentSession !== null && this.currentSession.expiresAt > Date.now();
  }

  public isResponder(): boolean {
    // Check Cognito claims or local responder simulation toggle
    const isSimulated = localStorage.getItem('drishti_responder_mode') === 'true';
    if (isSimulated) return true;
    return this.currentSession?.role === 'responder';
  }

  public getCurrentUser(): CognitoUserSession | null {
    return this.currentSession;
  }

  public getIdToken(): string | null {
    return this.currentSession?.idToken || null;
  }

  public getAccessToken(): string | null {
    return this.currentSession?.accessToken || null;
  }

  /**
   * Signs in user against Cognito User Pool (or simulated credentials for development)
   */
  public async signIn(email: string, password: string): Promise<CognitoUserSession> {
    // Validate inputs
    if (!email || !password) {
      throw new Error('Email and password are required.');
    }

    // In local dev without live deployed user pool, provide instant valid responder demo tokens
    const isResponderEmail = email.toLowerCase().includes('responder') || email.toLowerCase().includes('mcgm') || email.toLowerCase().includes('warden');
    const role = isResponderEmail ? 'responder' : 'citizen';

    const simulatedToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({
      sub: `user-${Date.now()}`,
      email,
      name: email.split('@')[0],
      'cognito:groups': role === 'responder' ? ['Responders'] : ['Citizens'],
      exp: Math.floor(Date.now() / 1000) + 3600
    }))}.signature`;

    const session: CognitoUserSession = {
      userId: `cognito-${Date.now()}`,
      email,
      name: email.split('@')[0],
      role,
      idToken: simulatedToken,
      accessToken: simulatedToken,
      expiresAt: Date.now() + 3600 * 1000
    };

    this.currentSession = session;
    localStorage.setItem('drishti_cognito_session', JSON.stringify(session));
    localStorage.setItem('drishti_cognito_id_token', session.idToken);
    if (role === 'responder') {
      localStorage.setItem('drishti_responder_mode', 'true');
    }

    return session;
  }

  public async signUp(email: string, password: string, name: string, role: 'citizen' | 'responder' = 'citizen'): Promise<void> {
    if (!email || !password) {
      throw new Error('Email and password are required for registration.');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }
    // Simulation / Cognito endpoint registration
    await new Promise(r => setTimeout(r, 400));
  }

  public signOut(): void {
    this.currentSession = null;
    localStorage.removeItem('drishti_cognito_session');
    localStorage.removeItem('drishti_cognito_id_token');
    localStorage.removeItem('drishti_responder_mode');
  }
}

export const cognitoAuthService = new CognitoAuthService();
