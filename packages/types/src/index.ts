/**
 * @fileoverview SECUREGUARD Core Enterprise Domain Types
 * Defines comprehensive TypeScript interfaces, enums, DTOs, and event payloads
 * across all security operations, threat intelligence, and risk domains.
 */

// ============================================================================
// 1. ENUMS & CONSTANTS
// ============================================================================

export const UserRole = {
  SUPER_ADMIN: 'Super Admin',
  SECURITY_ADMIN: 'Security Administrator',
  SOC_MANAGER: 'SOC Manager',
  SOC_ANALYST: 'SOC Analyst',
  SECURITY_ANALYST: 'Security Analyst',
  INCIDENT_RESPONDER: 'Incident Responder',
  VULNERABILITY_MANAGER: 'Vulnerability Manager',
  COMPLIANCE_OFFICER: 'Compliance Officer',
  AUDITOR: 'Auditor',
  IT_ADMINISTRATOR: 'IT Administrator',
  RISK_MANAGER: 'Risk Manager',
  THREAT_INTEL_ANALYST: 'Threat Intelligence Analyst',
  VIEWER: 'Viewer'
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const UserStatus = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  LOCKED: 'Locked',
  PENDING_VERIFICATION: 'Pending Verification'
} as const;
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

export const IncidentSeverity = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low'
} as const;
export type IncidentSeverity = (typeof IncidentSeverity)[keyof typeof IncidentSeverity];

export const IncidentPriority = {
  P1: 'P1 - Urgent',
  P2: 'P2 - High',
  P3: 'P3 - Medium',
  P4: 'P4 - Low'
} as const;
export type IncidentPriority = (typeof IncidentPriority)[keyof typeof IncidentPriority];

export const IncidentStatus = {
  NEW: 'New',
  ASSIGNED: 'Assigned',
  INVESTIGATING: 'Investigating',
  CONTAINED: 'Contained',
  ERADICATION: 'Eradication',
  RECOVERY: 'Recovery',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed'
} as const;
export type IncidentStatus = (typeof IncidentStatus)[keyof typeof IncidentStatus];

export const IncidentCategory = {
  MALWARE_INFECTION: 'Malware Infection',
  RANSOMWARE: 'Ransomware Attack',
  DATA_EXFILTRATION: 'Data Exfiltration',
  UNAUTHORIZED_ACCESS: 'Unauthorized Access',
  DENIAL_OF_SERVICE: 'Denial of Service',
  PHISHING_CAMPAIGN: 'Phishing Campaign',
  INSIDER_THREAT: 'Insider Threat',
  CREDENTIAL_COMPROMISE: 'Credential Compromise',
  SUPPLY_CHAIN_COMPROMISE: 'Supply Chain Compromise',
  ZERO_DAY_EXPLOIT: 'Zero-Day Exploit',
  POLICY_VIOLATION: 'Policy Violation'
} as const;
export type IncidentCategory = (typeof IncidentCategory)[keyof typeof IncidentCategory];

export const ThreatType = {
  MALWARE: 'Malware',
  RANSOMWARE: 'Ransomware',
  PHISHING: 'Phishing',
  DDOS: 'DDoS',
  BRUTE_FORCE: 'Brute Force',
  INSIDER_THREAT: 'Insider Threat',
  CREDENTIAL_THEFT: 'Credential Theft',
  DATA_BREACH: 'Data Breach',
  SQL_INJECTION: 'SQL Injection',
  XSS: 'XSS',
  BOTNET: 'Botnet',
  SUPPLY_CHAIN_ATTACK: 'Supply Chain Attack',
  APT: 'Advanced Persistent Threat'
} as const;
export type ThreatType = (typeof ThreatType)[keyof typeof ThreatType];

export const ThreatSeverity = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low'
} as const;
export type ThreatSeverity = (typeof ThreatSeverity)[keyof typeof ThreatSeverity];

export const ThreatStatus = {
  ACTIVE: 'Active',
  MONITORING: 'Monitoring',
  MITIGATED: 'Mitigated',
  BLOCKED: 'Blocked',
  ARCHIVED: 'Archived'
} as const;
export type ThreatStatus = (typeof ThreatStatus)[keyof typeof ThreatStatus];

export const VulnerabilitySeverity = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
  NONE: 'None'
} as const;
export type VulnerabilitySeverity = (typeof VulnerabilitySeverity)[keyof typeof VulnerabilitySeverity];

export const VulnerabilityStatus = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  PATCHED: 'Patched',
  RISK_ACCEPTED: 'Risk Accepted',
  FALSE_POSITIVE: 'False Positive',
  CLOSED: 'Closed'
} as const;
export type VulnerabilityStatus = (typeof VulnerabilityStatus)[keyof typeof VulnerabilityStatus];

export const AssetType = {
  SERVER: 'Server',
  WORKSTATION: 'Workstation',
  LAPTOP: 'Laptop',
  ROUTER: 'Router',
  SWITCH: 'Switch',
  FIREWALL: 'Firewall',
  DATABASE: 'Database',
  APPLICATION: 'Application',
  CLOUD_RESOURCE: 'Cloud Resource',
  IOT_DEVICE: 'IoT Device',
  VIRTUAL_MACHINE: 'Virtual Machine',
  CONTAINER: 'Container'
} as const;
export type AssetType = (typeof AssetType)[keyof typeof AssetType];

export const AssetCriticality = {
  TIER_1_MISSION_CRITICAL: 'Tier 1 - Mission Critical',
  TIER_2_BUSINESS_CRITICAL: 'Tier 2 - Business Critical',
  TIER_3_OPERATIONAL: 'Tier 3 - Operational',
  TIER_4_NON_CRITICAL: 'Tier 4 - Non-Critical'
} as const;
export type AssetCriticality = (typeof AssetCriticality)[keyof typeof AssetCriticality];

export const AssetStatus = {
  ONLINE: 'Online',
  OFFLINE: 'Offline',
  DEGRADED: 'Degraded',
  MAINTENANCE: 'Maintenance',
  DECOMMISSIONED: 'Decommissioned'
} as const;
export type AssetStatus = (typeof AssetStatus)[keyof typeof AssetStatus];

export const AlertSeverity = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
  INFORMATIONAL: 'Informational'
} as const;
export type AlertSeverity = (typeof AlertSeverity)[keyof typeof AlertSeverity];

export const AlertStatus = {
  NEW: 'New',
  ACKNOWLEDGED: 'Acknowledged',
  INVESTIGATING: 'Investigating',
  ESCALATED: 'Escalated',
  RESOLVED: 'Resolved',
  FALSE_POSITIVE: 'False Positive',
  CLOSED: 'Closed'
} as const;
export type AlertStatus = (typeof AlertStatus)[keyof typeof AlertStatus];

export const EventCategory = {
  AUTHENTICATION: 'Authentication',
  NETWORK_TRAFFIC: 'Network Traffic',
  FIREWALL: 'Firewall',
  ENDPOINT_DETECTION: 'Endpoint Detection',
  MALWARE_EVENT: 'Malware Event',
  PRIVILEGE_ESCALATION: 'Privilege Escalation',
  FILE_INTEGRITY: 'File Integrity',
  CONFIGURATION_CHANGE: 'Configuration Change',
  SUSPICIOUS_ACTIVITY: 'Suspicious Activity',
  DNS_TELEMETRY: 'DNS Telemetry',
  WEB_PROXY: 'Web Proxy'
} as const;
export type EventCategory = (typeof EventCategory)[keyof typeof EventCategory];

export const IOCType = {
  IP_ADDRESS: 'IPv4/IPv6 Address',
  DOMAIN: 'Domain Name',
  URL: 'URL',
  FILE_HASH_MD5: 'MD5 Hash',
  FILE_HASH_SHA1: 'SHA-1 Hash',
  FILE_HASH_SHA256: 'SHA-256 Hash',
  EMAIL_ADDRESS: 'Email Address',
  MALWARE_SIGNATURE: 'Malware Signature',
  CVE: 'CVE Identifier'
} as const;
export type IOCType = (typeof IOCType)[keyof typeof IOCType];

export const ComplianceStandard = {
  ISO_27001: 'ISO/IEC 27001:2022',
  NIST_CSF: 'NIST Cybersecurity Framework 2.0',
  SOC_2: 'SOC 2 Type II',
  GDPR: 'General Data Protection Regulation',
  PCI_DSS: 'PCI DSS v4.0',
  HIPAA: 'HIPAA Security Rule',
  CIS_CONTROLS: 'CIS Critical Security Controls v8'
} as const;
export type ComplianceStandard = (typeof ComplianceStandard)[keyof typeof ComplianceStandard];

export const ControlStatus = {
  COMPLIANT: 'Compliant',
  NON_COMPLIANT: 'Non-Compliant',
  PARTIALLY_COMPLIANT: 'Partially Compliant',
  NOT_APPLICABLE: 'Not Applicable',
  UNDER_REVIEW: 'Under Review'
} as const;
export type ControlStatus = (typeof ControlStatus)[keyof typeof ControlStatus];

export const PolicyStatus = {
  DRAFT: 'Draft',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  PUBLISHED: 'Published',
  ARCHIVED: 'Archived'
} as const;
export type PolicyStatus = (typeof PolicyStatus)[keyof typeof PolicyStatus];

export const PolicyCategory = {
  ACCESS_CONTROL: 'Access Control',
  DATA_PROTECTION: 'Data Protection & Privacy',
  INCIDENT_RESPONSE: 'Incident Response',
  NETWORK_SECURITY: 'Network Security',
  PASSWORD_AUTHENTICATION: 'Password & Authentication',
  BACKUP_DISASTER_RECOVERY: 'Backup & Disaster Recovery',
  ACCEPTABLE_USE: 'Acceptable Use Policy',
  VULNERABILITY_MANAGEMENT: 'Vulnerability & Patch Management',
  VENDOR_RISK: 'Third-Party & Vendor Risk'
} as const;
export type PolicyCategory = (typeof PolicyCategory)[keyof typeof PolicyCategory];

export const RiskLevel = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
  VERY_LOW: 'Very Low'
} as const;
export type RiskLevel = (typeof RiskLevel)[keyof typeof RiskLevel];

export const RiskStatus = {
  IDENTIFIED: 'Identified',
  ANALYZING: 'Analyzing',
  MITIGATING: 'Mitigating',
  ACCEPTED: 'Accepted',
  TRANSFERRED: 'Transferred',
  AVOIDED: 'Avoided',
  CLOSED: 'Closed'
} as const;
export type RiskStatus = (typeof RiskStatus)[keyof typeof RiskStatus];

export const AuditAction = {
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_CREATE: 'USER_CREATE',
  USER_UPDATE: 'USER_UPDATE',
  USER_DELETE: 'USER_DELETE',
  ROLE_ASSIGN: 'ROLE_ASSIGN',
  INCIDENT_CREATE: 'INCIDENT_CREATE',
  INCIDENT_UPDATE: 'INCIDENT_UPDATE',
  INCIDENT_DELETE: 'INCIDENT_DELETE',
  INCIDENT_ESCALATE: 'INCIDENT_ESCALATE',
  THREAT_CREATE: 'THREAT_CREATE',
  THREAT_UPDATE: 'THREAT_UPDATE',
  THREAT_DELETE: 'THREAT_DELETE',
  VULNERABILITY_CREATE: 'VULNERABILITY_CREATE',
  VULNERABILITY_UPDATE: 'VULNERABILITY_UPDATE',
  VULNERABILITY_DELETE: 'VULNERABILITY_DELETE',
  ASSET_CREATE: 'ASSET_CREATE',
  ASSET_UPDATE: 'ASSET_UPDATE',
  ASSET_DELETE: 'ASSET_DELETE',
  ALERT_ACKNOWLEDGE: 'ALERT_ACKNOWLEDGE',
  ALERT_ESCALATE: 'ALERT_ESCALATE',
  POLICY_UPDATE: 'POLICY_UPDATE',
  RISK_UPDATE: 'RISK_UPDATE',
  CONFIG_CHANGE: 'CONFIG_CHANGE',
  REPORT_GENERATE: 'REPORT_GENERATE'
} as const;
export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];

export const NotificationPriority = {
  URGENT: 'Urgent',
  HIGH: 'High',
  NORMAL: 'Normal',
  LOW: 'Low'
} as const;
export type NotificationPriority = (typeof NotificationPriority)[keyof typeof NotificationPriority];

export const NotificationCategory = {
  ALERT: 'Security Alert',
  INCIDENT: 'Incident Update',
  VULNERABILITY: 'Vulnerability Notice',
  COMPLIANCE: 'Compliance Audit',
  SYSTEM: 'System Health',
  POLICY: 'Policy Update'
} as const;
export type NotificationCategory = (typeof NotificationCategory)[keyof typeof NotificationCategory];

export const ReportType = {
  EXECUTIVE_SECURITY_SUMMARY: 'Executive Security Summary',
  INCIDENT_RESPONSE_POSTMORTEM: 'Incident Response & MTTR',
  VULNERABILITY_ASSESSMENT: 'Vulnerability & Patch Assessment',
  THREAT_INTELLIGENCE_BRIEF: 'Threat Intelligence Briefing',
  ASSET_INVENTORY_SECURITY: 'Asset Security & Risk Exposure',
  COMPLIANCE_AUDIT_READINESS: 'Regulatory Compliance Readiness',
  AUDIT_LOG_TRAIL: 'Enterprise Audit Trail & Forensics',
  RISK_REGISTER_OVERVIEW: 'Enterprise Risk Register & Matrix'
} as const;
export type ReportType = (typeof ReportType)[keyof typeof ReportType];

export const ReportFormat = {
  PDF: 'PDF',
  CSV: 'CSV',
  JSON: 'JSON'
} as const;
export type ReportFormat = (typeof ReportFormat)[keyof typeof ReportFormat];

// ============================================================================
// 2. AUTHENTICATION & USER MANAGEMENT
// ============================================================================

export interface IUser {
  id: string;
  email: string;
  passwordHash?: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department: string;
  title: string;
  status: UserStatus;
  avatarUrl?: string;
  phone?: string;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  failedLoginAttempts: number;
  lockoutUntil?: string | null;
  lastLoginAt?: string | null;
  lastLoginIp?: string | null;
  passwordChangedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface IUserSession {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userRole: UserRole;
  token: string;
  refreshToken: string;
  ipAddress: string;
  userAgent: string;
  deviceType: 'Desktop' | 'Mobile' | 'Tablet' | 'API Client';
  location?: string;
  isValid: boolean;
  expiresAt: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface ILoginHistory {
  id: string;
  userId?: string;
  email: string;
  ipAddress: string;
  userAgent: string;
  status: 'SUCCESS' | 'FAILED' | 'LOCKED_OUT' | '2FA_CHALLENGE';
  failureReason?: string;
  timestamp: string;
}

export interface IAuthTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  permissions: string[];
  sessionId: string;
  iat?: number;
  exp?: number;
}

// ============================================================================
// 3. ROLES & PERMISSIONS
// ============================================================================

export interface IPermission {
  id: string;
  code: string;
  module: string;
  description: string;
  action: 'view' | 'create' | 'update' | 'delete' | 'export' | 'approve' | 'execute';
}

export interface IRole {
  id: string;
  name: UserRole | string;
  description: string;
  isSystem: boolean;
  permissions: string[]; // array of permission codes
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 4. INCIDENT MANAGEMENT
// ============================================================================

export interface IIncidentTimelineEvent {
  id: string;
  timestamp: string;
  author: string;
  action: string;
  description: string;
  metadata?: Record<string, any>;
}

export interface IIncidentComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface IIncidentEvidence {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  fileHashSha256: string;
  uploadedBy: string;
  uploadedAt: string;
  description?: string;
  downloadUrl?: string;
}

export interface IIncident {
  id: string;
  incidentNumber: string; // e.g., "INC-2026-0842"
  title: string;
  description: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  priority: IncidentPriority;
  status: IncidentStatus;
  affectedAssetId?: string;
  affectedAssetName?: string;
  affectedUserId?: string;
  affectedUserName?: string;
  source: string;
  assignedAnalystId?: string;
  assignedAnalystName?: string;
  reportedById: string;
  reportedByName: string;
  detectionTime: string;
  containmentTime?: string | null;
  resolutionTime?: string | null;
  impactAssessment: string;
  rootCauseAnalysis?: string;
  resolutionSummary?: string;
  notes: string;
  tags: string[];
  timeline: IIncidentTimelineEvent[];
  comments: IIncidentComment[];
  evidence: IIncidentEvidence[];
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 5. THREAT MANAGEMENT
// ============================================================================

export interface IMITREMapping {
  tacticId: string;
  tacticName: string;
  techniqueId: string;
  techniqueName: string;
  subTechniqueId?: string;
}

export interface IThreat {
  id: string;
  threatCode: string; // e.g. "THR-9041"
  name: string;
  type: ThreatType;
  severity: ThreatSeverity;
  status: ThreatStatus;
  threatScore: number; // 0 to 100
  confidenceScore: number; // 0 to 100
  originCountry?: string;
  threatActor?: string;
  description: string;
  mitreTactics: string[];
  mitreTechniques: string[];
  mitreMappings: IMITREMapping[];
  affectedAssetsCount: number;
  indicatorsOfCompromise: string[];
  mitigationStrategy: string;
  assignedToId?: string;
  assignedToName?: string;
  firstDetectedAt: string;
  lastObservedAt: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 6. VULNERABILITY MANAGEMENT
// ============================================================================

export interface ICVSSv3Score {
  vectorString: string;
  baseScore: number;
  temporalScore?: number;
  environmentalScore?: number;
  attackVector: 'NETWORK' | 'ADJACENT' | 'LOCAL' | 'PHYSICAL';
  attackComplexity: 'LOW' | 'HIGH';
  privilegesRequired: 'NONE' | 'LOW' | 'HIGH';
  userInteraction: 'NONE' | 'REQUIRED';
  scope: 'UNCHANGED' | 'CHANGED';
  confidentialityImpact: 'NONE' | 'LOW' | 'HIGH';
  integrityImpact: 'NONE' | 'LOW' | 'HIGH';
  availabilityImpact: 'NONE' | 'LOW' | 'HIGH';
}

export interface IVulnerability {
  id: string;
  cveId: string; // e.g., "CVE-2026-2149"
  cweId?: string; // e.g., "CWE-89"
  title: string;
  description: string;
  cvssScore: number;
  cvssDetails: ICVSSv3Score;
  severity: VulnerabilitySeverity;
  status: VulnerabilityStatus;
  affectedAssetId: string;
  affectedAssetName: string;
  affectedAssetIp?: string;
  detectedDate: string;
  dueDate: string;
  assignedPersonId?: string;
  assignedPersonName?: string;
  remediationSteps: string;
  patchVersion?: string;
  exploitAvailable: boolean;
  epssScore?: number; // Exploit Prediction Scoring System 0.0 - 1.0
  riskAcceptanceReason?: string;
  closedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 7. ASSET MANAGEMENT
// ============================================================================

export interface IAsset {
  id: string;
  assetTag: string; // e.g. "AST-SRV-0012"
  name: string;
  type: AssetType;
  operatingSystem: string;
  osVersion?: string;
  ipAddress: string;
  macAddress: string;
  location: string;
  ownerDepartment: string;
  ownerId?: string;
  ownerName?: string;
  criticality: AssetCriticality;
  status: AssetStatus;
  securityScore: number; // 0 to 100
  openVulnerabilitiesCount: number;
  activeIncidentsCount: number;
  installedSoftware?: string[];
  lastScanDate: string;
  isProtected: boolean;
  edrAgentVersion?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 8. SECURITY ALERTS & SIEM EVENTS
// ============================================================================

export interface ISecurityAlert {
  id: string;
  alertNumber: string; // e.g. "ALT-5521"
  title: string;
  description: string;
  severity: AlertSeverity;
  status: AlertStatus;
  source: string; // e.g. "Suricata IDS", "CrowdStrike EDR", "AWS GuardDuty"
  sourceIp?: string;
  destinationIp?: string;
  destinationPort?: number;
  associatedAssetId?: string;
  associatedAssetName?: string;
  mitreTactic?: string;
  mitreTechnique?: string;
  escalatedToIncidentId?: string;
  assignedAnalystId?: string;
  assignedAnalystName?: string;
  acknowledgedAt?: string | null;
  resolvedAt?: string | null;
  timestamp: string;
  rawPayload?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface ISecurityEvent {
  id: string;
  eventId: string;
  timestamp: string;
  category: EventCategory;
  severity: AlertSeverity;
  sourceIp: string;
  destinationIp: string;
  sourcePort?: number;
  destinationPort?: number;
  protocol: 'TCP' | 'UDP' | 'ICMP' | 'HTTP' | 'HTTPS' | 'SSH' | 'DNS' | 'OTHER';
  hostName: string;
  userName?: string;
  processName?: string;
  actionTaken: 'ALLOWED' | 'BLOCKED' | 'ALERTED' | 'DROPPED';
  message: string;
  rawLog: string;
  geoCountry?: string;
  geoCity?: string;
}

// ============================================================================
// 9. THREAT INTELLIGENCE (IOCs & ACTORS)
// ============================================================================

export interface IThreatIndicator {
  id: string;
  iocCode: string;
  value: string;
  type: IOCType;
  threatType: ThreatType;
  threatScore: number; // 0 to 100
  confidenceScore: number; // 0 to 100
  threatActor?: string;
  malwareFamily?: string;
  source: string; // e.g. "AlienVault OTX", "MISP Feed", "Internal SOC"
  description: string;
  isActive: boolean;
  firstSeen: string;
  lastSeen: string;
  mitreTechniques: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IThreatActor {
  id: string;
  actorCode: string; // e.g. "APT28"
  name: string;
  aliases: string[];
  countryOfOrigin: string;
  motivation: string;
  targetSectors: string[];
  targetRegions: string[];
  firstObserved: string;
  sophistication: 'Low' | 'Moderate' | 'Advanced' | 'State-Sponsored';
  associatedMalware: string[];
  techniquesUsed: string[];
  description: string;
  activeStatus: boolean;
}

// ============================================================================
// 10. COMPLIANCE & POLICIES
// ============================================================================

export interface IComplianceEvidence {
  id: string;
  title: string;
  fileName: string;
  uploadedBy: string;
  uploadedAt: string;
  status: 'VALID' | 'EXPIRED' | 'PENDING_REVIEW';
  validUntil: string;
  downloadUrl?: string;
}

export interface IComplianceControl {
  id: string;
  standard: ComplianceStandard;
  controlId: string; // e.g. "A.5.15", "PR.AC-1", "CC6.1"
  name: string;
  domain: string;
  description: string;
  requirements: string;
  status: ControlStatus;
  evidenceItems: IComplianceEvidence[];
  ownerId?: string;
  ownerName?: string;
  lastAssessedDate: string;
  nextReviewDate: string;
  remediationPlan?: string;
  complianceScore: number; // 0 - 100
  createdAt: string;
  updatedAt: string;
}

export interface ISecurityPolicy {
  id: string;
  policyCode: string; // e.g. "POL-SEC-01"
  title: string;
  category: PolicyCategory;
  version: string; // e.g. "2.1.0"
  status: PolicyStatus;
  ownerId: string;
  ownerName: string;
  approverId?: string;
  approverName?: string;
  scope: string;
  content: string;
  effectiveDate: string;
  reviewDate: string;
  approvedAt?: string | null;
  changeLog: {
    version: string;
    changedBy: string;
    changedAt: string;
    description: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 11. RISK MANAGEMENT
// ============================================================================

export interface IRisk {
  id: string;
  riskCode: string; // e.g. "RSK-0482"
  title: string;
  category: string;
  description: string;
  likelihood: number; // 1 to 5
  impact: number; // 1 to 5
  inherentRiskScore: number; // likelihood * impact (1 to 25)
  residualRiskScore: number; // calculated after mitigation (1 to 25)
  riskLevel: RiskLevel;
  riskOwnerId: string;
  riskOwnerName: string;
  status: RiskStatus;
  mitigationStrategy: string;
  mitigationProgress: number; // 0 - 100%
  targetDate: string;
  reviewFrequencyMonths: number;
  affectedAssets: string[];
  acceptanceJustification?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 12. AUDIT LOGGING
// ============================================================================

export interface IAuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: AuditAction | string;
  module: string;
  targetId?: string;
  targetType?: string;
  ipAddress: string;
  userAgent: string;
  device: string;
  description: string;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  status: 'SUCCESS' | 'FAILURE';
  timestamp: string;
}

// ============================================================================
// 13. NOTIFICATIONS
// ============================================================================

export interface INotification {
  id: string;
  recipientId: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  isRead: boolean;
  actionLink?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

// ============================================================================
// 14. REPORTING
// ============================================================================

export interface IReport {
  id: string;
  title: string;
  type: ReportType;
  format: ReportFormat;
  generatedById: string;
  generatedByName: string;
  dateRangeStart: string;
  dateRangeEnd: string;
  fileSizeBytes: number;
  downloadUrl: string;
  status: 'COMPLETED' | 'PROCESSING' | 'FAILED';
  summaryData?: Record<string, any>;
  createdAt: string;
}

// ============================================================================
// 15. DASHBOARD & METRICS PAYLOADS
// ============================================================================

export interface IExecutiveDashboardData {
  securityScore: number;
  riskScore: number;
  activeThreatsCount: number;
  criticalIncidentsCount: number;
  openVulnerabilitiesCount: number;
  complianceScore: number;
  protectedAssetsCount: number;
  totalAssetsCount: number;
  securityTrends: { month: string; score: number; incidents: number; threats: number }[];
  threatTrends: { name: string; count: number }[];
  incidentSeverityBreakdown: { name: string; value: number; color: string }[];
  recentActivities: IAuditLog[];
}

export interface ISOCDashboardData {
  liveEventsCount: number;
  activeAlertsCount: number;
  criticalAlertsCount: number;
  blockedAttacks24h: number;
  failedLogins24h: number;
  suspiciousIpsCount: number;
  eventsPerMinute: { time: string; events: number; blocked: number }[];
  alertsBySeverity: { severity: string; count: number }[];
  attackOrigins: { country: string; code: string; attacks: number; lat: number; lng: number }[];
  analystWorkload: { name: string; assigned: number; resolved: number }[];
  latestEvents: ISecurityEvent[];
  latestAlerts: ISecurityAlert[];
}

export interface IIncidentResponseDashboardData {
  totalIncidents: number;
  openIncidents: number;
  investigatingIncidents: number;
  containedIncidents: number;
  resolvedIncidents: number;
  criticalIncidents: number;
  averageResolutionHours: number;
  averageDetectionMinutes: number;
  incidentTrend: { week: string; opened: number; closed: number }[];
  severityDistribution: { severity: string; count: number }[];
  categoryDistribution: { category: string; count: number }[];
  analystPerformance: { analyst: string; resolvedCount: number; avgHours: number }[];
}

export interface IVulnerabilityDashboardData {
  totalVulnerabilities: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  patchedCount: number;
  unpatchedCount: number;
  overdueCount: number;
  cvssDistribution: { range: string; count: number }[];
  remediationBurndown: { month: string; detected: number; resolved: number }[];
  topVulnerableAssets: { assetName: string; ip: string; vulnScore: number; openVulns: number }[];
}

export interface IThreatIntelligenceDashboardData {
  threatActorsCount: number;
  malwareFamiliesCount: number;
  totalIocCount: number;
  maliciousIpsCount: number;
  maliciousDomainsCount: number;
  maliciousHashesCount: number;
  threatFeedTrends: { date: string; newIOCs: number; correlatedAlerts: number }[];
  topTargetedSectors: { sector: string; attackCount: number }[];
  threatDistributionByType: { type: string; count: number }[];
  activeThreatActors: IThreatActor[];
}

export interface IComplianceDashboardData {
  overallComplianceScore: number;
  frameworkScores: { standard: ComplianceStandard; score: number; passed: number; failed: number; pending: number }[];
  controlStatusCounts: { status: ControlStatus; count: number }[];
  auditReadinessIndex: number;
  upcomingReviews: IComplianceControl[];
}

export interface IRiskDashboardData {
  enterpriseRiskScore: number;
  criticalRisksCount: number;
  highRisksCount: number;
  mediumRisksCount: number;
  lowRisksCount: number;
  riskMatrix5x5: { likelihood: number; impact: number; count: number; level: RiskLevel }[];
  mitigationProgressSummary: { category: string; avgProgress: number }[];
  topRisks: IRisk[];
}

export interface IAssetSecurityDashboardData {
  totalAssets: number;
  protectedAssets: number;
  vulnerableAssets: number;
  offlineAssets: number;
  criticalAssets: number;
  averageHealthScore: number;
  assetsByType: { type: AssetType; count: number }[];
  assetsByCriticality: { criticality: AssetCriticality; count: number }[];
  complianceCoverage: number;
}

// ============================================================================
// 16. COMMON API REQUEST & RESPONSE WRAPPERS
// ============================================================================

export interface IApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
  timestamp: string;
}

export interface IPaginatedResult<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface IQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filter?: Record<string, any>;
  startDate?: string;
  endDate?: string;
}

export interface IGlobalSearchResult {
  query: string;
  totalMatches: number;
  results: {
    id: string;
    entityType: 'incident' | 'threat' | 'vulnerability' | 'asset' | 'alert' | 'user' | 'policy' | 'risk' | 'ioc' | 'compliance';
    title: string;
    subtitle: string;
    badge: string;
    badgeColor: 'red' | 'yellow' | 'green' | 'blue' | 'purple' | 'gray';
    link: string;
  }[];
}
