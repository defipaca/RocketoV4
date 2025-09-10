export interface IntegrityCheck {
  isValid: boolean;
  reason?: string;
}

export interface IntegrityService {
  verifySubmission(proof: { url?: string; text?: string }): Promise<IntegrityCheck>;
  checkRateLimit(userId: string): Promise<IntegrityCheck>;
  detectDuplicateLink(url: string, excludeSubmissionId?: string): Promise<IntegrityCheck>;
}

class BasicIntegrityService implements IntegrityService {
  private submissionCounts = new Map<string, { count: number; lastReset: number }>();

  async verifySubmission(proof: { url?: string; text?: string }): Promise<IntegrityCheck> {
    // Basic validation
    if (!proof.url && !proof.text) {
      return { isValid: false, reason: 'Proof is required' };
    }

    if (proof.url && !this.isValidUrl(proof.url)) {
      return { isValid: false, reason: 'Invalid URL format' };
    }

    if (proof.text && proof.text.length > 2000) {
      return { isValid: false, reason: 'Text proof too long' };
    }

    return { isValid: true };
  }

  async checkRateLimit(userId: string): Promise<IntegrityCheck> {
    const now = Date.now();
    const minute = Math.floor(now / 60000);
    const key = `${userId}-${minute}`;
    
    const current = this.submissionCounts.get(key) || { count: 0, lastReset: minute };
    
    if (current.lastReset < minute) {
      current.count = 0;
      current.lastReset = minute;
    }

    if (current.count >= 6) { // SUBMISSION_RATE_LIMIT_PER_MINUTE
      return { isValid: false, reason: 'Rate limit exceeded' };
    }

    current.count++;
    this.submissionCounts.set(key, current);

    return { isValid: true };
  }

  async detectDuplicateLink(url: string, excludeSubmissionId?: string): Promise<IntegrityCheck> {
    // This would typically check against the database
    // For now, we'll implement a basic check
    return { isValid: true };
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}

export const integrityService = new BasicIntegrityService();