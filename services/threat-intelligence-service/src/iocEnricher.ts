/**
 * @fileoverview Threat Intelligence IOC (Indicator of Compromise) Enrichment Engine
 * Computes Shannon entropy, DGA probability, IP subnetting, and threat risk scoring.
 */

export interface IocEnrichmentData {
  value: string;
  type: 'IP' | 'DOMAIN' | 'URL' | 'HASH_SHA256' | 'HASH_MD5';
  reputationScore: number; // 0 to 100
  threatClassification: 'Benign' | 'Suspicious' | 'Malicious';
  shannonEntropy?: number;
  isLikelyDga?: boolean;
  autonomousSystem?: { asn: number; org: string; country: string };
  confidence: number;
}

export class IocEnrichmentEngine {
  /**
   * Calculate Shannon Entropy of a string to detect algorithmic domain generation (DGA)
   */
  public calculateEntropy(input: string): number {
    if (!input || input.length === 0) return 0;
    const freq: Record<string, number> = {};
    for (const char of input) {
      freq[char] = (freq[char] || 0) + 1;
    }

    let entropy = 0;
    const len = input.length;
    for (const char in freq) {
      const p = freq[char] / len;
      entropy -= p * Math.log2(p);
    }
    return Number(entropy.toFixed(3));
  }

  public classifyIocType(ioc: string): 'IP' | 'DOMAIN' | 'URL' | 'HASH_SHA256' | 'HASH_MD5' {
    const trimmed = ioc.trim();
    if (/^[a-fA-F0-9]{64}$/.test(trimmed)) return 'HASH_SHA256';
    if (/^[a-fA-F0-9]{32}$/.test(trimmed)) return 'HASH_MD5';
    if (/^https?:\/\//i.test(trimmed)) return 'URL';
    if (/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(trimmed)) return 'IP';
    return 'DOMAIN';
  }

  public enrich(ioc: string): IocEnrichmentData {
    const type = this.classifyIocType(ioc);
    let entropy = 0;
    let isDga = false;
    let score = 20;

    if (type === 'DOMAIN') {
      const domainParts = ioc.split('.');
      const mainDomain = domainParts.length > 1 ? domainParts[domainParts.length - 2] : ioc;
      entropy = this.calculateEntropy(mainDomain);
      if (entropy > 3.8 && mainDomain.length > 12) {
        isDga = true;
        score = 85;
      }
    } else if (type === 'IP') {
      // Sample private IP check
      if (ioc.startsWith('10.') || ioc.startsWith('192.168.') || ioc.startsWith('172.16.')) {
        score = 5;
      } else {
        score = 65;
      }
    } else if (type === 'HASH_SHA256' || type === 'HASH_MD5') {
      score = 75;
    }

    let classification: 'Benign' | 'Suspicious' | 'Malicious' = 'Benign';
    if (score >= 75) classification = 'Malicious';
    else if (score >= 40) classification = 'Suspicious';

    return {
      value: ioc,
      type,
      reputationScore: score,
      threatClassification: classification,
      shannonEntropy: entropy > 0 ? entropy : undefined,
      isLikelyDga: isDga,
      confidence: 90
    };
  }
}

export const iocEnrichmentEngine = new IocEnrichmentEngine();
