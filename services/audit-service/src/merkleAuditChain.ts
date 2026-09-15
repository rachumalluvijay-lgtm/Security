/**
 * @fileoverview Merkle Tree Cryptographic Audit Trail Engine
 * Guarantees tamper-evidence and cryptographic immutability of system audit logs.
 */

import crypto from 'crypto';

export interface AuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  metadata: Record<string, any>;
  previousHash?: string;
}

export class MerkleAuditEngine {
  private sha256(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  public hashRecord(record: AuditRecord): string {
    const payload = [
      record.id,
      record.timestamp,
      record.actor,
      record.action,
      record.target,
      JSON.stringify(record.metadata),
      record.previousHash || 'GENESIS'
    ].join('|');
    return this.sha256(payload);
  }

  public buildMerkleRoot(hashes: string[]): string {
    if (hashes.length === 0) return this.sha256('EMPTY_TREE');
    if (hashes.length === 1) return hashes[0];

    let currentLayer = [...hashes];

    while (currentLayer.length > 1) {
      const nextLayer: string[] = [];
      for (let i = 0; i < currentLayer.length; i += 2) {
        const left = currentLayer[i];
        const right = (i + 1 < currentLayer.length) ? currentLayer[i + 1] : left;
        nextLayer.push(this.sha256(left + right));
      }
      currentLayer = nextLayer;
    }

    return currentLayer[0];
  }

  public generateMerkleProof(hashes: string[], targetIndex: number): string[] {
    const proof: string[] = [];
    if (targetIndex < 0 || targetIndex >= hashes.length) return proof;

    let currentLayer = [...hashes];
    let index = targetIndex;

    while (currentLayer.length > 1) {
      const isRight = index % 2 === 1;
      const pairIndex = isRight ? index - 1 : index + 1;

      if (pairIndex < currentLayer.length) {
        proof.push(currentLayer[pairIndex]);
      } else {
        proof.push(currentLayer[index]);
      }

      const nextLayer: string[] = [];
      for (let i = 0; i < currentLayer.length; i += 2) {
        const left = currentLayer[i];
        const right = (i + 1 < currentLayer.length) ? currentLayer[i + 1] : left;
        nextLayer.push(this.sha256(left + right));
      }
      currentLayer = nextLayer;
      index = Math.floor(index / 2);
    }

    return proof;
  }

  public verifyProof(leafHash: string, proof: string[], rootHash: string, leafIndex: number): boolean {
    let currentHash = leafHash;
    let index = leafIndex;

    for (const sibling of proof) {
      const isRight = index % 2 === 1;
      if (isRight) {
        currentHash = this.sha256(sibling + currentHash);
      } else {
        currentHash = this.sha256(currentHash + sibling);
      }
      index = Math.floor(index / 2);
    }

    return currentHash === rootHash;
  }
}

export const merkleAuditEngine = new MerkleAuditEngine();
