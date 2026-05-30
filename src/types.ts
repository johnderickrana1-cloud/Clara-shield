/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VirtualFile {
  id: string;
  name: string;
  type: 'file' | 'folder' | 'shortcut';
  size: number; // in KB
  content: string; // text or simulated hash
  isHidden: boolean;
  targetPath?: string; // to demonstrate shortcut behavior
  hash: string; // MD5/SHA256 simulated signature
}

export interface VirtualDrive {
  id: string;
  name: string;
  letter: string; // e.g. "D:", "E:"
  capacityGB: number;
  files: VirtualFile[];
  isInserted: boolean;
  isMarkedSafe: 'safe' | 'unsafe' | 'unscanned';
}

export interface MalwareDefinition {
  id: string;
  name: string;
  type: 'Worm' | 'Trojan' | 'Ransomware' | 'Malware' | 'ShortcutVirus' | 'Adware';
  riskScore: 'Low' | 'Medium' | 'High' | 'Critical';
  signatureHash: string; // MD5/SHA256 signature to look for
  detectionRule: string; // description
  heuristicRule?: string; // behavior trigger keyword (e.g. double extension, autorun.inf)
  description: string;
}

export interface QuarantineItem {
  id: string;
  originalName: string;
  originalPath: string;
  fileSize: number;
  driveId: string;
  quarantinedAt: string;
  malwareType: string;
  riskScore: 'Low' | 'Medium' | 'High' | 'Critical';
  contentBackup: string;
  hash: string;
}

export interface ThreatLog {
  id: string;
  timestamp: string;
  event: string;
  driveName: string;
  fileName: string;
  actionTaken: 'Quarantined' | 'Deleted' | 'Recovered' | 'Detected' | 'Bypassed' | 'Immunized' | 'Cleaned';
  malwareType: string;
  riskScore: 'Healthy' | 'Low' | 'Medium' | 'High' | 'Critical';
  details: string;
}

export interface ScanResult {
  scanId: string;
  scannedAt: string;
  driveName: string;
  drivePath: string;
  totalFilesScanned: number;
  threatsDetected: number;
  threatsQuarantined: number;
  threatsDeleted: number;
  filesHealed: number; // shortcut virus repairs
  isDriveSafe: boolean;
  scanDurationMs: number;
}
