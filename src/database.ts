/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MalwareDefinition, VirtualDrive, ThreatLog } from './types.ts';

/**
 * Signature database representing real-world classifications
 */
export const MALWARE_SIGNATURE_DB: MalwareDefinition[] = [
  {
    id: "sig_001",
    name: "Worm.Win32.Autorun.inf",
    type: "Worm",
    riskScore: "Critical",
    signatureHash: "e492ca76378e919df43a9de0ccfedac8",
    detectionRule: "Matches typical malicious autorun instructions triggering payload on insert.",
    heuristicRule: "autorun.inf",
    description: "Tries to automatically run scripts or executables whenever the USB drive is mapped to any workspace."
  },
  {
    id: "sig_002",
    name: "Trojan.Agent.DoubleExtension",
    type: "Trojan",
    riskScore: "High",
    signatureHash: "a904d9cf9e13b865cb4659228499de8b",
    detectionRule: "Double file extensions commonly used to masquerade malicious executables as user documents.",
    heuristicRule: "double_extension",
    description: "Tricks the user into clicking an executable believing it is a harmless document, e.g. Resume.pdf.exe"
  },
  {
    id: "sig_003",
    name: "Worm.Shortcut.lnk",
    type: "ShortcutVirus",
    riskScore: "High",
    signatureHash: "f15e01b3334bb7d82cc7887e14fde74c",
    detectionRule: "Hides actual file structures on the drive and generates false shortcuts pointing to malware loops.",
    heuristicRule: "shortcut_infection",
    description: "Hides all files under attributes (S, H) while recreating them as .lnk shortcut targets linked to malicious agents."
  },
  {
    id: "sig_004",
    name: "Ransomware.CryptoLocker.Sim",
    type: "Ransomware",
    riskScore: "Critical",
    signatureHash: "7b0b6bc7db9ee1446779bb50ccfedac8",
    detectionRule: "Rapid bulk modification, adding .locked or .encrypted suffixes, and inserting ransom notes.",
    heuristicRule: "ransom_note_detected",
    description: "Encrypts user items on any portable medium and demands virtual payment to access original documents."
  },
  {
    id: "sig_005",
    name: "Adware.PUP.Bundler",
    type: "Adware",
    riskScore: "Low",
    signatureHash: "3b08e2cf9e13b865cb4659228499d342",
    detectionRule: "Signature check for standard bundling utilities pushing unwanted browser hijacking bars.",
    heuristicRule: "ad_popups",
    description: "Presents nagging user notices, changes active landing pages, and injects sponsored blocks."
  },
  {
    id: "sig_006",
    name: "Malware.Miner.CoinStore",
    type: "Malware",
    riskScore: "Medium",
    signatureHash: "8c77ecbdce1eb865cb4659228499fbcf",
    detectionRule: "High compute background execution thread masquerading as svchost or standard task runner.",
    heuristicRule: "miner_agent",
    description: "Silently exploits system compute cores in the background to solve cryptographic chains without user consent."
  }
];

export const INITIAL_DRIVES: VirtualDrive[] = [
  {
    id: "drive_lexar",
    name: "Lexar Pro USB 3.1",
    letter: "D:",
    capacityGB: 32,
    isInserted: false,
    isMarkedSafe: 'unscanned',
    files: [
      {
        id: "lexar_f1",
        name: "Financial_Report_2026.xlsx",
        type: "file",
        size: 1024,
        content: "Company revenue and expense spreadsheets for Q1 2026. Financial metrics show 14% growth.",
        isHidden: false,
        hash: "7f4c0a76c8c8cb8df43b2def0ccfed21"
      },
      {
        id: "lexar_f2",
        name: "Important_Keys.txt",
        type: "file",
        size: 15,
        content: "Backup secret codes. Ensure storage is fully secure.",
        isHidden: false,
        hash: "b02d847688eef19df43a9de0ccfed999"
      }
    ]
  },
  {
    id: "drive_sandisk",
    name: "SanDisk Cruzer Fit",
    letter: "E:",
    capacityGB: 16,
    isInserted: false,
    isMarkedSafe: 'unscanned',
    files: [
      {
        id: "sandisk_f1",
        name: "Photos_Archive.zip",
        type: "file",
        size: 15420,
        content: "Compressed folder containing 128 JPEG files of vacation pictures.",
        isHidden: false,
        hash: "3b4f6cf9e13b865cb4659228499db3bf"
      },
      {
        id: "sandisk_f2",
        name: "autorun.inf",
        type: "file",
        size: 1,
        content: "[autorun]\nopen=malicious_payload.exe\nicon=drive.ico",
        isHidden: true,
        hash: "e492ca76378e919df43a9de0ccfedac8" // worm signature
      },
      {
        id: "sandisk_f3",
        name: "malicious_payload.exe",
        type: "file",
        size: 2048,
        content: "MZ? REPETITIVE SYSTEM LOOP SCRIPT. EXE TRIGGER PACKETS.",
        isHidden: false,
        hash: "7ba84a32338ff912a78e91defacc437c"
      },
      {
        id: "sandisk_f4",
        name: "Vacation_Video_HD.mp4.exe",
        type: "file",
        size: 5120,
        content: "Spoofed media file executable carrying spyware agents.",
        isHidden: false,
        hash: "a904d9cf9e13b865cb4659228499de8b" // double extension signature
      }
    ]
  },
  {
    id: "drive_kingston",
    name: "Kingston DataTraveler",
    letter: "F:",
    capacityGB: 64,
    isInserted: false,
    isMarkedSafe: 'unscanned',
    files: [
      {
        id: "kingston_f1",
        name: "My Documents.lnk",
        type: "shortcut",
        size: 2,
        content: "cmd.exe /c start /B wscript.exe //B //E:vbs \"_system.vbs\"",
        isHidden: false,
        targetPath: "DANGER LINK",
        hash: "f15e01b3334bb7d82cc7887e14fde74c" // shortcut virus signature
      },
      {
        id: "kingston_f2",
        name: "Photos.lnk",
        type: "shortcut",
        size: 2,
        content: "cmd.exe /v /c powershell -windowstyle hidden -noprofile",
        isHidden: false,
        targetPath: "DANGER LINK",
        hash: "f15e01b3334bb7d82cc7887e14fde74c" // shortcut virus signature
      },
      {
        id: "kingston_f3",
        name: "My Documents",
        type: "folder",
        size: 0,
        content: "Folder contains valuable files, currently hidden by malware.",
        isHidden: true, // hidden by shortcut virus
        hash: "ffffffffffffffffffffffffffffffff"
      },
      {
        id: "kingston_f4",
        name: "Photos",
        type: "folder",
        size: 0,
        content: "Folder contains JPEG assets, currently hidden by malware.",
        isHidden: true, // hidden by shortcut virus
        hash: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee"
      },
      {
        id: "kingston_f5",
        name: "Thesis_Draft_V2.docx",
        type: "file",
        size: 450,
        content: "College graduation project file. Focuses on cryptography techniques.",
        isHidden: true, // hidden by shortcut virus
        hash: "78f4a012a677efc8feef221efcba93a2"
      }
    ]
  }
];

export const INITIAL_LOGS: ThreatLog[] = [
  {
    id: "log_init",
    timestamp: "2026-05-30 11:12:00",
    event: "System Startup",
    driveName: "Local Computer (C:)",
    fileName: "-",
    actionTaken: "Immunized",
    malwareType: "-",
    riskScore: "Healthy",
    details: "Clara-Shield Security Center initialized successfully. Offline signature database loaded (6 active definitions)."
  },
  {
    id: "log_chk",
    timestamp: "2026-05-30 11:12:05",
    event: "Real-time Monitor Status",
    driveName: "Local Computer (C:)",
    fileName: "watchdog_daemon.py",
    actionTaken: "Cleaned",
    malwareType: "-",
    riskScore: "Healthy",
    details: "Watcher listening on OS device change events (WM_DEVICECHANGE/udev emulator)."
  }
];
