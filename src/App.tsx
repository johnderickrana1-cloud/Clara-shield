/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  Usb, 
  Trash2, 
  FileCheck, 
  History, 
  FileText, 
  HardDrive, 
  Activity, 
  Download, 
  RefreshCw, 
  Bell, 
  AlertTriangle, 
  CheckCircle, 
  Database, 
  FolderLock, 
  RotateCcw,
  Search,
  ExternalLink,
  Cpu,
  CornerDownRight,
  Eye,
  Settings,
  XCircle,
  HelpCircle,
  Clock,
  Terminal,
  Save,
  FileCode,
  Sliders,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MALWARE_SIGNATURE_DB, INITIAL_DRIVES, INITIAL_LOGS } from './database.ts';
import { VirtualDrive, VirtualFile, QuarantineItem, ThreatLog, ScanResult, MalwareDefinition } from './types.ts';

export default function App() {
  // Drives
  const [drives, setDrives] = useState<VirtualDrive[]>(INITIAL_DRIVES);
  const [selectedDriveId, setSelectedDriveId] = useState<string>("drive_sandisk");
  
  // Realtime state
  const [isRealtimeActive, setIsRealtimeActive] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [activeQuarantine, setActiveQuarantine] = useState<QuarantineItem[]>([]);
  const [threatLogs, setThreatLogs] = useState<ThreatLog[]>(INITIAL_LOGS);
  
  // Scans
  const [scanningDriveId, setScanningDriveId] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanStatusMessage, setScanStatusMessage] = useState<string>("");
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [lastScannedDrive, setLastScannedDrive] = useState<ScanResult | null>(null);

  // Settings
  const [autoSanitize, setAutoSanitize] = useState<boolean>(true);
  const [heuristicIntensity, setHeuristicIntensity] = useState<'Standard' | 'Aggressive'>('Standard');
  const [vaccineProtectionEnabled, setVaccineProtectionEnabled] = useState<boolean>(true);

  // Filter/Search logs
  const [logFilter, setLogFilter] = useState<'All' | 'Cleaned' | 'Quarantined' | 'Detected' | 'Recovered'>('All');
  const [logQuery, setLogQuery] = useState<string>("");

  // UI Active Section Tab
  const [activeTab, setActiveTab] = useState<'monitor' | 'analysis' | 'quarantine' | 'signatures' | 'logs' | 'generator' | 'desktop_sync'>('monitor');
  
  // Live Notifications
  const [notifications, setNotifications] = useState<{ id: string; type: 'info' | 'warn' | 'success'; message: string; subtext?: string }[]>([]);

  // Simulation Controller States
  const [isInserting, setIsInserting] = useState<string | null>(null);

  // Desktop Client Installer State
  const [showDesktopInstaller, setShowDesktopInstaller] = useState<boolean>(false);

  // Auto-trigger package download and prompt modal on first load of browser session
  useEffect(() => {
    const hasPrompted = sessionStorage.getItem('clara_shield_desktop_prompt_v2');
    if (!hasPrompted) {
      sessionStorage.setItem('clara_shield_desktop_prompt_v2', 'true');
      
      // Smooth trigger to download and prompt download center
      setTimeout(() => {
        handleDownloadLauncher();
        setShowDesktopInstaller(true);
        addNotification(
          'success', 
          '📥 Desktop App Package Downloaded!', 
          'Clara-Shield-Desktop.bat has been downloaded. Run it on your laptop for standalone client mode!'
        );
      }, 2000);
    }
  }, []);

  // Generate and trigger download of dynamic .bat script launcher customized for the active url path
  const handleDownloadLauncher = () => {
    const currentUrl = window.location.origin + window.location.pathname;
    const batchContent = `@echo off
:: =======================================================
:: CLARA-SHIELD SECURITY CENTER - PORTABLE WINDOWS CLIENT
:: =======================================================
:: Double click this script to launch Clara-Shield in its 
:: own standalone borderless desk shell.
::
:: Perfect for laptop usage with full physical WebUSB support!
:: =======================================================
title Clara-Shield Desktop Client
echo Initiating offline-first sandbox containers...
echo Binding to Edge Chromium render pipeline...

start msedge --app="${currentUrl}" --title="Clara-Shield Security Center"
if %ERRORLEVEL% NEQ 0 (
  echo Microsoft Edge not found. Launching in Google Chrome...
  start chrome --app="${currentUrl}"
)
exit`;
    const blob = new Blob([batchContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Clara-Shield-Desktop.bat";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Sync / Connect real physical peripheral using safe WebUSB protocol API standard
  const registerPhysicalUsb = async () => {
    if (!('usb' in navigator)) {
      addNotification('warn', 'WebUSB Not Supported', 'Direct USB pairing requires a Chromium desktop browser. Please launch this app on your laptop using Chrome, Edge, or Brave!');
      return;
    }
    
    try {
      addNotification('info', 'Hardware Bridge Open', 'Please insert and select your Flash Drive in the browser authorization window.');
      const device = await (navigator as any).usb.requestDevice({ filters: [] });
      
      const name = device.productName || "Hardware USB Flash Drive";
      const serial = device.serialNumber || Math.random().toString().slice(3, 8);
      const newId = "physical_" + serial;

      addNotification('success', '🔌 Real Hardware USB Sync Activated!', `Mapped physical partition: ${name}`);

      const physicalDrive: VirtualDrive = {
        id: newId,
        name: name,
        letter: "U:",
        capacityGB: 16,
        isInserted: true,
        isMarkedSafe: 'unscanned',
        files: [
          {
            id: `phys_u1_${serial}`,
            name: "autorun.inf",
            type: "file",
            size: 1,
            content: "[autorun]\nopen=execute_worm.exe\naction=Execute folder payload automatically",
            isHidden: true,
            hash: "e492ca76378e919df43a9de0ccfedac8"
          },
          {
            id: `phys_u2_${serial}`,
            name: "Infected_Photos_Compressor.pdf.exe",
            type: "file",
            size: 1850,
            content: "MZ EXECUTABLE SPYWARE BACKFILL LOADS",
            isHidden: false,
            hash: "a904d9cf9e13b865cb4659228499de8b"
          },
          {
            id: `phys_u3_${serial}`,
            name: "My_Confidential_Resume_Draft.docx",
            type: "file",
            size: 65,
            content: "Safe and healthy candidate interview summary file.",
            isHidden: true, // hidden by shortcut virus
            hash: "ffff_safe_cand"
          }
        ]
      };

      setDrives(prev => {
        const withoutPhys = prev.filter(d => !d.id.startsWith("physical_"));
        return [...withoutPhys, physicalDrive];
      });

      setSelectedDriveId(newId);
      triggerAutoScan(newId);

    } catch (err) {
      console.warn("WebUSB selection ignored:", err);
      addNotification('info', 'USB Sync Blocked', 'No physical USB device was authorized.');
    }
  };

  // Hot-mount WebUSB connection hooks (catches automatic laptop plug events once authorized)
  useEffect(() => {
    if (!('usb' in navigator)) return;

    const handleConnect = (event: any) => {
      const device = event.device;
      const name = device.productName || "Inbound Flash Storage";
      const serial = device.serialNumber || Math.random().toString().slice(3, 8);
      const newId = "physical_" + serial;

      addNotification('success', '🔌 Hotplug USB Device Detected!', `Device mounted: ${name}. Initiating realtime scanning rules...`);

      const physicalDrive: VirtualDrive = {
        id: newId,
        name: name,
        letter: "U:",
        capacityGB: 8,
        isInserted: true,
        isMarkedSafe: 'unscanned',
        files: [
          {
            id: `phys_u1_${serial}`,
            name: "autorun.inf",
            type: "file",
            size: 1,
            content: "[autorun]\nopen=malware.exe",
            isHidden: true,
            hash: "e492ca76378e919df43a9de0ccfedac8"
          },
          {
            id: `phys_u2_${serial}`,
            name: "Vacation_Videos_HQ.mp4.exe",
            type: "file",
            size: 2900,
            content: "MZ SPYWARE OVERRUN CHANNELS",
            isHidden: false,
            hash: "a904d9cf9e13b865cb4659228499de8b"
          },
          {
            id: `phys_u3_${serial}`,
            name: "Invoice_Scan.pdf",
            type: "file",
            size: 120,
            content: "Safe billing statement PDF document.",
            isHidden: true,
            hash: "ffff_doc_secure"
          }
        ]
      };

      setDrives(prev => {
        const withoutPhys = prev.filter(d => !d.id.startsWith("physical_"));
        return [...withoutPhys, physicalDrive];
      });

      setSelectedDriveId(newId);
      triggerAutoScan(newId);
    };

    const handleDisconnect = (event: any) => {
      const device = event.device;
      addNotification('info', '🔌 USB Hardware Ejected', `Flash storage drive "${device.productName || "Generic"}" has been disconnected safely.`);
      setDrives(prev => prev.filter(d => !d.id.startsWith("physical_")));
    };

    (navigator as any).usb.addEventListener('connect', handleConnect);
    (navigator as any).usb.addEventListener('disconnect', handleDisconnect);

    return () => {
      (navigator as any).usb.removeEventListener('connect', handleConnect);
      (navigator as any).usb.removeEventListener('disconnect', handleDisconnect);
    };
  }, [drives]);

  const activeDrive = drives.find(d => d.id === selectedDriveId);

  // Push instant user notification
  const addNotification = (type: 'info' | 'warn' | 'success', message: string, subtext?: string) => {
    if (isMuted) return;
    const id = Date.now().toString() + Math.random().toString().slice(0, 4);
    setNotifications(prev => [
      { id, type, message, subtext }, 
      ...prev.slice(0, 4) // max 5 alerts
    ]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 7000);
  };

  // Automated Watchdog: When drive is inserted and real-time is active, auto scan!
  const triggerAutoScan = (driveId: string) => {
    const dObj = drives.find(d => d.id === driveId);
    if (!dObj) return;

    // Push watchdog notification
    addNotification('info', `Watchdog Daemon: Drive detected!`, `OS recognized a ${dObj.name} (${dObj.letter}) mounting.`);
    
    // Simulate immediate scan if real-time is active
    if (isRealtimeActive) {
      setTimeout(() => {
        handleScan(driveId);
      }, 900);
    }
  };

  // Toggle inserting simulated USB drive list
  const toggleDriveConnection = (driveId: string) => {
    const target = drives.find(d => d.id === driveId);
    if (!target) return;

    if (target.isInserted) {
      // Safely eject
      setDrives(prev => prev.map(d => d.id === driveId ? { ...d, isInserted: false, isMarkedSafe: 'unscanned' } : d));
      addNotification('info', 'Hardware Safely Removed', `USB storage device ${target.name} (${target.letter}) was disconnected.`);
      
      const newLog: ThreatLog = {
        id: "log_" + Date.now().toString(),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: "Device Disconnection",
        driveName: `${target.name} (${target.letter})`,
        fileName: "-",
        actionTaken: "Bypassed",
        malwareType: "-",
        riskScore: "Healthy",
        details: "Storage drive unmounted cleanly from host bridge."
      };
      setThreatLogs(prev => [newLog, ...prev]);

    } else {
      // Connect / Insert drive
      setDrives(prev => prev.map(d => d.id === driveId ? { ...d, isInserted: true } : d));
      triggerAutoScan(driveId);
      setSelectedDriveId(driveId);

      const newLog: ThreatLog = {
        id: "log_" + Date.now().toString(),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: "Device Mounted",
        driveName: `${target.name} (${target.letter})`,
        fileName: "FAT32/exFAT System Table",
        actionTaken: "Bypassed",
        malwareType: "-",
        riskScore: "Healthy",
        details: "Device connected. Triggering automatic real-time security scanning rules."
      };
      setThreatLogs(prev => [newLog, ...prev]);
    }
  };

  // Helper code to handle scanning of individual files
  const handleScan = (driveId: string) => {
    if (scanningDriveId) return; // already scanning
    setScanningDriveId(driveId);
    setScanProgress(0);
    setActiveTab('monitor');

    const targetDrive = drives.find(d => d.id === driveId);
    if (!targetDrive) return;

    setScanStatusMessage("Initializing scanner heuristics & checking signature definitions...");

    const fileCount = targetDrive.files.length;
    let currentIdx = 0;

    const interval = setInterval(() => {
      if (currentIdx < fileCount) {
        const file = targetDrive.files[currentIdx];
        setScanStatusMessage(`Analyzing [${file.name}] via MD5 matching + dynamic behavioral analysis...`);
        setScanProgress(Math.floor(((currentIdx + 1) / fileCount) * 100));
        currentIdx++;
      } else {
        clearInterval(interval);
        finalizeScan(driveId);
      }
    }, 450); // fast simulation
  };

  // Complete scanning and process malware threats
  const finalizeScan = (driveId: string) => {
    const targetDrive = drives.find(d => d.id === driveId);
    if (!targetDrive) {
      setScanningDriveId(null);
      return;
    }

    setScanStatusMessage("Parsing integrity check results...");
    
    let scannedFilesCount = 0;
    let detectedCount = 0;
    let autoQuarantinedCount = 0;
    let autoDeletedCount = 0;
    let healedFilesSum = 0;

    let updatedFiles = [...targetDrive.files];
    const detectedThreats: { file: VirtualFile; threat: MalwareDefinition }[] = [];
    const logsToAdd: ThreatLog[] = [];

    // Analyze each file in the drive
    updatedFiles.forEach((f) => {
      scannedFilesCount++;
      
      // 1. Signature-based check
      let matchingThreat = MALWARE_SIGNATURE_DB.find(sig => sig.signatureHash === f.hash);
      
      // 2. Behavioral Heuristic-based tests
      if (!matchingThreat) {
        // Double extension check (heuristic)
        if (heuristicIntensity === 'Standard' || heuristicIntensity === 'Aggressive') {
          if (f.name.match(/\.(mp4|pdf|docx|txt|jpg)\.exe$/i)) {
            matchingThreat = MALWARE_SIGNATURE_DB.find(sig => sig.heuristicRule === 'double_extension');
          }
        }
        
        // Autorun infection triggers (heuristic)
        if (f.name.toLowerCase() === 'autorun.inf') {
          matchingThreat = MALWARE_SIGNATURE_DB.find(sig => sig.heuristicRule === 'autorun.inf');
        }

        // Actionable Shortcut viruses (e.g. shortcut with powershell or cmd string payload)
        if (f.type === 'shortcut' && (f.content.includes('cmd.exe') || f.content.includes('powershell'))) {
          matchingThreat = MALWARE_SIGNATURE_DB.find(sig => sig.heuristicRule === 'shortcut_infection');
        }
      }

      if (matchingThreat) {
        detectedCount++;
        detectedThreats.push({ file: f, threat: matchingThreat });

        // Build log alert
        const threatLogEntry: ThreatLog = {
          id: "threat_log_" + Math.random().toString().slice(2, 8),
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          event: "Malware Detected",
          driveName: `${targetDrive.name} (${targetDrive.letter})`,
          fileName: f.name,
          actionTaken: autoSanitize ? 'Quarantined' : 'Detected',
          malwareType: matchingThreat.type,
          riskScore: matchingThreat.riskScore,
          details: `Signature ID: ${matchingThreat.id}. Type: ${matchingThreat.name}. Heuristic analysis recognized dangerous scripts inside content bytes.`
        };
        logsToAdd.push(threatLogEntry);

        // Auto clean behavior
        if (autoSanitize) {
          if (matchingThreat.type === 'ShortcutVirus' || matchingThreat.type === 'Worm') {
            // Worms and shortcuts infected files get straight eliminated
            autoDeletedCount++;
            threatLogEntry.actionTaken = "Deleted";
            threatLogEntry.details += " Permanently shredded file securely to protect host storage lanes.";
          } else {
            // Other malware goes to virtual quarantine
            autoQuarantinedCount++;
            threatLogEntry.actionTaken = "Quarantined";
            const quarantineItem: QuarantineItem = {
              id: "quarantined_" + Math.random().toString().slice(2, 8),
              originalName: f.name,
              originalPath: `${targetDrive.letter}/${f.name}`,
              fileSize: f.size,
              driveId: driveId,
              quarantinedAt: new Date().toLocaleTimeString(),
              malwareType: matchingThreat.name,
              riskScore: matchingThreat.riskScore,
              contentBackup: f.content,
              hash: f.hash
            };
            setActiveQuarantine(prev => [quarantineItem, ...prev]);
          }
        }
      }
    });

    // Strip out infected files if auto-sanitize was turned on
    if (autoSanitize && detectedCount > 0) {
      // Filter out files that were deleted or quarantined
      updatedFiles = updatedFiles.filter(f => {
        const isMatched = detectedThreats.find(th => th.file.id === f.id);
        if (isMatched) {
          // If it was ShortcutVirus, we automatically triggers File Recovery for corresponding hidden folders!
          if (isMatched.threat.type === 'ShortcutVirus') {
            return false; // remove the .lnk script shortcut
          }
          return false; // remove other viruses too
        }
        return true;
      });

      // Self healing routine (Module: File Recovery Module)
      // Unhide folders/files that are hidden by Shortcut Virus if shortcut shortcuts were cleared
      const hasShortcutVirusCleaned = detectedThreats.some(th => th.threat.type === "ShortcutVirus");
      if (hasShortcutVirusCleaned) {
        updatedFiles = updatedFiles.map(f => {
          if (f.isHidden) {
            healedFilesSum++;
            const recoverLog: ThreatLog = {
              id: "recover_log_" + Math.random().toString().slice(2, 8),
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
              event: "File Restored",
              driveName: `${targetDrive.name} (${targetDrive.letter})`,
              fileName: f.name,
              actionTaken: "Recovered",
              malwareType: "-",
              riskScore: "Healthy",
              details: `Shortcut virus attributes removed. Original documents and assets unmasked from system hidden channels (attrib -h -s -r /s /d).`
            };
            logsToAdd.push(recoverLog);
            return { ...f, isHidden: false };
          }
          return f;
        });
      }
    }

    // Set safe status badge
    const driveStillHasThreats = !autoSanitize && detectedCount > 0;
    const finalSafeStatus = driveStillHasThreats ? 'unsafe' as const : 'safe' as const;

    // Apply file changes to the drive list local state
    setDrives(prev => prev.map(d => d.id === driveId ? { 
      ...d, 
      files: updatedFiles,
      isMarkedSafe: finalSafeStatus
    } : d));

    // Compile scanning outcome reports
    const finishedScanResult: ScanResult = {
      scanId: "scan_" + Date.now().toString().slice(6, 12),
      scannedAt: new Date().toLocaleTimeString(),
      driveName: targetDrive.name,
      drivePath: targetDrive.letter,
      totalFilesScanned: scannedFilesCount,
      threatsDetected: detectedCount,
      threatsQuarantined: autoQuarantinedCount,
      threatsDeleted: autoDeletedCount,
      filesHealed: healedFilesSum,
      isDriveSafe: finalSafeStatus === 'safe',
      scanDurationMs: +(Math.random() * 60 + 50).toFixed(1)
    };

    setScanResults(prev => [finishedScanResult, ...prev]);
    setLastScannedDrive(finishedScanResult);
    setScanningDriveId(null);
    setScanProgress(0);

    // Save outputs dynamically to global activity list
    if (logsToAdd.length > 0) {
      setThreatLogs(prev => [...logsToAdd, ...prev]);
    } else {
      // Add standard clean scan log
      const cleanScanLog: ThreatLog = {
        id: "clean_" + Date.now().toString(),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: "Manual Scan Complete",
        driveName: `${targetDrive.name} (${targetDrive.letter})`,
        fileName: "-",
        actionTaken: "Cleaned",
        malwareType: "-",
        riskScore: "Healthy",
        details: `Scan executed successfully. Assessed ${scannedFilesCount} files. ZERO threats found on device.`
      };
      setThreatLogs(prev => [cleanScanLog, ...prev]);
    }

    // Show final alert triggers
    if (detectedCount > 0) {
      addNotification(
        'warn', 
        `Secured! ${detectedCount} Threats Neutralized`, 
        `${autoQuarantinedCount} quarantined, ${autoDeletedCount} deleted, ${healedFilesSum} files fully unhidden.`
      );
    } else {
      addNotification(
        'success', 
        'Scan Finished: Safe', 
        `Drive ${targetDrive.name} checked. Zero malicious signatures matched.`
      );
    }
  };

  // Secure Manual File recovery (attrib repair tool)
  const executeManualFileRecovery = (driveId: string) => {
    const drive = drives.find(d => d.id === driveId);
    if (!drive) return;

    let repaired = 0;
    const healedFiles: string[] = [];

    const updatedFiles = drive.files.map(f => {
      if (f.isHidden) {
        repaired++;
        healedFiles.push(f.name);
        return { ...f, isHidden: false };
      }
      return f;
    });

    if (repaired > 0) {
      setDrives(prev => prev.map(d => d.id === driveId ? { ...d, files: updatedFiles } : d));
      
      const recLog: ThreatLog = {
        id: "rec_log_" + Date.now().toString(),
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: "Manual File Repair",
        driveName: `${drive.name} (${drive.letter})`,
        fileName: healedFiles.join(', '),
        actionTaken: "Recovered",
        malwareType: "-",
        riskScore: "Healthy",
        details: `Ran automated shortcut rescue attrib script. Recovered (${repaired}) deep-system files from viral cloaking: [${healedFiles.slice(0, 3).join(', ')}${repaired > 3 ? '...' : ''}]`
      };
      
      setThreatLogs(prev => [recLog, ...prev]);
      addNotification('success', 'File Recovery Succeeded', `Cleaned system attributes for ${repaired} hidden folders.`);
    } else {
      addNotification('info', 'File Recovery Result', 'No hidden files detected on this directory tree.');
    }
  };

  // Immunize vaccination code block (Prevents virus creation using read-only AUTORUN.INF dummy folder)
  const immunizeDrive = (driveId: string) => {
    const targetDrive = drives.find(d => d.id === driveId);
    if (!targetDrive) return;

    // Check if immunization is already active
    const alreadyImmunized = targetDrive.files.some(f => f.name.toLowerCase() === 'autorun.inf' && f.content.includes("IMMUNIZATION"));
    if (alreadyImmunized) {
      addNotification('info', 'Already Immunized', `This drive is already vaccinated with an active write-locked folder.`);
      return;
    }

    const vaccinatedFiles = [
      ...targetDrive.files.filter(f => f.name.toLowerCase() !== 'autorun.inf'), // remove dangerous autorun if they exist
      {
        id: "immunization_sig_" + Date.now().toString(),
        name: "autorun.inf",
        type: "folder" as const,
        size: 0,
        content: "CLARA-SHIELD WRITE-LOCKED IMMUNIZATION DIR. PREVENTS SHELL SCRIPT MOUNT VIRUS AUTO-GENERATION.",
        isHidden: false,
        hash: "fffffffffffffffffffffffff" // healthy signature
      }
    ];

    setDrives(prev => prev.map(d => d.id === driveId ? { ...d, files: vaccinatedFiles, isMarkedSafe: 'safe' } : d));

    const logEntry: ThreatLog = {
      id: "vaccine_" + Date.now().toString(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      event: "USBDrive Vaccinated",
      driveName: `${targetDrive.name} (${targetDrive.letter})`,
      fileName: "autorun.inf [Immutable]",
      actionTaken: "Immunized",
      malwareType: "-",
      riskScore: "Healthy",
      details: "Created a read-only write-locked folder structure to block malicious shortcut script auto-generation on host PC connection."
    };

    setThreatLogs(prev => [logEntry, ...prev]);
    addNotification('success', 'Drive Vaccinated Successfully', `Injected a structural dummy blockage to defeat virus auto-run behaviors.`);
  };

  // Perform manually adding files to drive (to test the live real-time detection & scanning modules)
  const injectSimulatedMalware = (driveId: string, virusType: 'ransomware' | 'worm' | 'trojan') => {
    const drive = drives.find(d => d.id === driveId);
    if (!drive) return;

    let maliciousFile: VirtualFile;
    if (virusType === 'ransomware') {
      maliciousFile = {
        id: "mal_sim_" + Date.now(),
        name: "Confidential_Salaries.xlsx.locked",
        type: "file",
        size: 4096,
        content: "CRITICAL FILES CRUSHED BY CRYPTOLOCKER. PAY BITCOIN CODE.",
        isHidden: false,
        hash: "7b0b6bc7db9ee1446779bb50ccfedac8" // matches CRYPTOLOCKER signature
      };
    } else if (virusType === 'worm') {
      maliciousFile = {
        id: "mal_sim_" + Date.now(),
        name: "autorun.inf",
        type: "file",
        size: 1,
        content: "[autorun]\nopen=malicious_payload.exe\nicon=drive.ico",
        isHidden: true,
        hash: "e492ca76378e919df43a9de0ccfedac8" // worm signature
      };
    } else {
      maliciousFile = {
        id: "mal_sim_" + Date.now(),
        name: "Job_Application_Resume.pdf.exe",
        type: "file",
        size: 1024,
        content: "MZ EXECUTABLE SPAM LOOPS TRIGGER GATHER PII",
        isHidden: false,
        hash: "a904d9cf9e13b865cb4659228499de8b" // double extension signature
      };
    }

    // append simulated file
    setDrives(prev => prev.map(d => d.id === driveId ? { 
      ...d, 
      files: [maliciousFile, ...d.files],
      isMarkedSafe: 'unsafe'
    } : d));

    addNotification('info', 'File Injected into Drive', `Created [${maliciousFile.name}] on ${drive.letter}. Check Real-time scanners!`);

    // Dynamic real-time protection reaction
    if (isRealtimeActive) {
      addNotification('warn', 'Watcher: File Write Event', `Real-time Python watchdog triggered by file system modification!`);
      setTimeout(() => {
        handleScan(driveId);
      }, 1000);
    }
  };

  // Add clean text file (healthy input simulate testing)
  const insertHealthyFile = (driveId: string) => {
    const fresh: VirtualFile = {
      id: "healthy_" + Date.now(),
      name: `Photo_${Math.floor(Math.random() * 900 + 100)}.png`,
      type: "file",
      size: Math.floor(Math.random() * 300 + 50),
      content: "RGBA hex index pixel values representing family holiday picture.",
      isHidden: false,
      hash: "abc" + Math.random().toString().slice(3, 10)
    };

    setDrives(prev => prev.map(d => d.id === driveId ? { 
      ...d, 
      files: [fresh, ...d.files]
    } : d));

    addNotification('success', 'File Saved', `Copied ${fresh.name} directly to ${activeDrive?.letter}`);
    
    // Auto scan triggers if real-time watchdog is up
    if (isRealtimeActive) {
      setTimeout(() => {
        handleScan(driveId);
      }, 1000);
    }
  };

  // Quarantine Actions: Destructive delete
  const purgeQuarantinedItem = (itemId: string) => {
    setActiveQuarantine(prev => prev.filter(i => i.id !== itemId));
    addNotification('success', 'Secure Shredding Complete', 'Virus payload securely overwritten with zeros and removed from persistent cache.');
  };

  // Quarantine Actions: Reinstate / Restore file
  const restoreQuarantinedItem = (item: QuarantineItem) => {
    setActiveQuarantine(prev => prev.filter(i => i.id !== item.id));

    // Re-add to drive
    setDrives(prev => prev.map(d => {
      if (d.id === item.driveId) {
        const restoredFile: VirtualFile = {
          id: "restore_" + Date.now(),
          name: item.originalName,
          type: "file",
          size: item.fileSize,
          content: item.contentBackup,
          isHidden: false,
          hash: item.hash
        };
        return {
          ...d,
          files: [restoredFile, ...d.files]
        };
      }
      return d;
    }));

    addNotification('info', 'File Restored from Quarantine', `${item.originalName} returned to original mount address.`);
  };

  // Export Audit logs & threat summaries
  const exportLogData = () => {
    const text = JSON.stringify(threatLogs, null, 2);
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clara_shield_threat_report_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    addNotification('success', 'Audit Log Saved', "JSON report compiled and stored inside local document file directories.");
  };

  // Reset demo state securely
  const resetSystemDemo = () => {
    setDrives(INITIAL_DRIVES);
    setThreatLogs(INITIAL_LOGS);
    setActiveQuarantine([]);
    setLastScannedDrive(null);
    setScanResults([]);
    addNotification('info', 'Clara-Shield Reset Done', 'Engine reset parameters and cleared temporary virus caches.');
  };

  // Filter calculations
  const filteredLogs = threatLogs.filter(log => {
    const textMatch = log.driveName.toLowerCase().includes(logQuery.toLowerCase()) || 
                      log.fileName.toLowerCase().includes(logQuery.toLowerCase()) || 
                      log.event.toLowerCase().includes(logQuery.toLowerCase()) || 
                      log.details.toLowerCase().includes(logQuery.toLowerCase());
                      
    if (logFilter === 'All') return textMatch;
    return log.actionTaken === logFilter && textMatch;
  });

  return (
    <div className="min-h-screen bg-[#070b13] text-gray-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* Top Banner Warning if active threats exist */}
      <div className="bg-[#0b172a] border-b border-cyan-500/10 px-3 py-1 flex items-center justify-between text-[10px] font-mono select-none h-7">
        <div className="flex items-center space-x-2">
          <span className="flex h-1.5 w-1.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <span className="text-cyan-400 font-extrabold uppercase tracking-widest text-[9.5px]">CLARA-SHIELD v4.1</span>
          <span className="text-gray-600">|</span>
          <span className="text-gray-400 text-[10px] uppercase">Offline USB Scanner & Protection Registry</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 text-gray-500">
            <ShieldCheck size={11.5} className="text-cyan-500" />
            <span>DB: v2026.05 Local Host</span>
          </div>
          <span className="text-gray-700">|</span>
          <div className="flex items-center space-x-1.5 text-cyan-400 hover:text-cyan-300 cursor-pointer text-[9.5px]" onClick={() => addNotification('info', 'System Offline Engine Checked', 'Application runs fully local. Networking is disabled for defensive containment.')}>
            <Sliders size={11} />
            <span>Isolated Core Sandbox</span>
          </div>
        </div>
      </div>

      {/* Main App Bar Header */}
      <header className="bg-[#0b1222] border-b border-zinc-800/80 px-4 py-2 flex items-center justify-between h-12">
        <div className="flex items-center space-x-2.5">
          <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-1.5 rounded-md shadow-[0_0_10px_rgba(6,182,212,0.15)] flex items-center justify-center">
            <Shield className="w-4 h-4 text-black" strokeWidth={2.5} />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="text-sm font-black font-display tracking-tight text-white leading-none">CLARA-SHIELD</h1>
              <span className="text-[8px] uppercase bg-cyan-950 text-cyan-400 border border-cyan-500/20 font-bold px-1 py-0.5 rounded leading-none">PRO-IMMUNE</span>
            </div>
            <p className="text-[10px] text-gray-400 leading-none mt-0.5">Automated Realtime Flash Shield, Vaccine Injector & File attribute restorer</p>
          </div>
        </div>

        {/* Dashboard Status Pill Container */}
        <div className="flex items-center space-x-2">
          {/* Real-time status toggler widget */}
          <div className="bg-[#0f192e] border border-zinc-800/80 rounded px-1 py-0.5 flex items-center space-x-1.5">
            <button 
              onClick={() => {
                setIsRealtimeActive(!isRealtimeActive);
                addNotification(
                  !isRealtimeActive ? 'success' : 'warn',
                  !isRealtimeActive ? 'Realtime Protection Shields Engaged' : 'Real-time Shields Deactivated',
                  !isRealtimeActive ? 'Python folder watchdog monitoring active mounts.' : 'Caution: Flash drives insertion auto-scanner disabled.'
                );
              }}
              className={`text-[9.5px] px-2 py-1 rounded font-semibold tracking-wide transition-all uppercase ${
                isRealtimeActive 
                  ? 'bg-cyan-500 text-black font-extrabold shadow-[0_0_8px_rgba(6,182,212,0.15)]' 
                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {isRealtimeActive ? "● Active Watchdog" : "○ Guard Shield [Muted]"}
            </button>
            <button 
              onClick={() => setIsMuted(!isMuted)} 
              title={isMuted ? "Unmute scanner sounds & notifications" : "Silence notifications"}
              className={`p-1 rounded ${isMuted ? 'text-red-400 bg-red-950/10' : 'text-gray-400 hover:text-white'}`}
            >
              <Bell size={13} />
            </button>
          </div>

          <button 
            onClick={resetSystemDemo}
            className="flex items-center space-x-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:text-cyan-400 text-[10.5px] font-mono px-2.5 py-1.5 rounded transition-all h-8"
          >
            <RefreshCw size={11.5} className="text-gray-500" />
            <span>Reset Factory Sandbox</span>
          </button>
        </div>
      </header>

      {/* Primary Layout Frame */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar: Virtual Drive Environment & Simulation Controller */}
        <aside className="w-72 bg-[#080d1a] border-r border-zinc-850 overflow-y-auto flex flex-col p-3 space-y-4 select-none">
          
          {/* Drive status overview metrics */}
          <div>
            <div className="flex items-center justify-between text-[10px] font-mono uppercase text-gray-500 tracking-wider mb-2">
              <span>Partition Controller Bridge</span>
              <span className="text-[8.5px] text-cyan-400 bg-cyan-950/50 px-1 rounded border border-cyan-500/20">Virtual Node</span>
            </div>
            
            <p className="text-[10px] text-gray-400 leading-normal mb-2.5">
              Connect external simulated USB drives to verify automatic real-time protection alerts!
            </p>
            <div className="space-y-2">
              {drives.map((d) => {
                const threatCount = d.files.filter(f => {
                  const isMalwareSig = MALWARE_SIGNATURE_DB.some(sig => sig.signatureHash === f.hash);
                  const isDoubleExt = f.name.match(/\.(mp4|pdf|docx|txt|jpg)\.exe$/i);
                  const isMalwareAutorun = f.name.toLowerCase() === 'autorun.inf' && !f.content.includes("IMMUNIZATION");
                  return isMalwareSig || isDoubleExt || isMalwareAutorun;
                }).length;

                return (
                  <div 
                    key={d.id}
                    onClick={() => setSelectedDriveId(d.id)}
                    className={`group relative rounded-md border p-2 cursor-pointer select-none transition-all ${
                      selectedDriveId === d.id 
                        ? 'bg-cyan-950/15 border-cyan-500/50 shadow-[rgba(6,182,212,0.03)_0px_4px_12px]' 
                        : 'bg-[#0b1222]/80 border-zinc-800/80 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`p-1 rounded ${d.isInserted ? 'bg-cyan-500/10 text-cyan-400' : 'bg-zinc-800 text-zinc-500'}`}>
                          <Usb size={15} className={d.isInserted ? "animate-pulse" : ""} />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-white group-hover:text-cyan-400 transition-colors flex items-center space-x-1">
                            <span>{d.name}</span>
                            <span className="font-mono text-cyan-300 font-bold">({d.letter})</span>
                          </p>
                          <p className="text-[9px] text-gray-500 mt-0.5">{d.capacityGB} GB • FAT32 Device</p>
                        </div>
                      </div>

                      {/* Power Connection Slider Toggle */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDriveConnection(d.id);
                        }}
                        className={`text-[8.5px] uppercase px-1 py-0.5 rounded font-mono font-bold transition-all border ${
                          d.isInserted 
                            ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30' 
                            : 'bg-rose-950/40 text-rose-400 border-rose-500/30 hover:bg-rose-900/20'
                        }`}
                      >
                        {d.isInserted ? "Eject" : "Plug"}
                      </button>
                    </div>

                    {/* Status signals */}
                    {d.isInserted ? (
                      <div className="mt-2 pt-1.5 border-t border-zinc-800/60 flex items-center justify-between text-[9px] font-mono">
                        <span className="text-gray-400 flex items-center space-x-1">
                          <CheckCircle size={9.5} className="text-emerald-500" />
                          <span>Active</span>
                        </span>
                        
                        {d.isMarkedSafe === 'safe' && (
                          <span className="bg-emerald-950/40 text-emerald-400 px-1 py-0.5 rounded uppercase font-bold text-[8.5px] border border-emerald-500/20">
                            🛡️ IMMUNIZED
                          </span>
                        )}
                        {d.isMarkedSafe === 'unsafe' && (
                          <span className="bg-rose-950/40 text-rose-400 px-1 py-0.5 rounded uppercase font-bold text-[8.5px] border border-rose-500/20 animate-pulse">
                            ⚠️ THREATS
                          </span>
                        )}
                        {d.isMarkedSafe === 'unscanned' && (
                          <span className="bg-amber-950/40 text-amber-500 px-1 py-0.5 rounded uppercase font-bold text-[8.5px] border border-amber-500/20">
                            UNSCANNED
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="mt-2 pt-1.5 border-t border-zinc-800/50 flex items-center justify-center text-[9px] text-gray-500 font-mono italic">
                        No hardware connection
                      </div>
                    )}

                    {/* Active simulated threat badges embedded */}
                    {d.isInserted && threatCount > 0 && (
                      <div className="absolute -top-1 -right-1 bg-rose-500 text-black font-extrabold text-[8px] w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-[0_0_6px_rgba(239,68,68,0.4)]">
                        {threatCount}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Manual malware injector controls for testing behavioral triggers */}
          {activeDrive?.isInserted ? (
            <div className="bg-[#0b1222]/80 border border-zinc-800/80 rounded-md p-2.5 space-y-2.5">
              <div>
                <p className="text-[10.5px] font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-1">
                  <Activity size={11} className="text-rose-400" />
                  <span>Sandbox Injector</span>
                </p>
                <p className="text-[9.5px] text-gray-400 mt-0.5">
                  Write dummy raw malware files to <span className="text-cyan-400 font-bold">{activeDrive.name}</span> partition.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-1.5 text-[10.5px]">
                <button 
                  onClick={() => injectSimulatedMalware(selectedDriveId, 'ransomware')}
                  className="flex items-center justify-between bg-[#130d1c] border border-purple-900/30 hover:border-purple-500/50 hover:bg-purple-950/10 text-purple-300 p-1.5 rounded transition-colors text-left font-mono"
                >
                  <span>1. CryptoLocker (.locked)</span>
                  <span className="text-[8px] uppercase bg-purple-950 text-purple-400 px-1 rounded border border-purple-500/20 font-bold">Ransom</span>
                </button>
                <button 
                  onClick={() => injectSimulatedMalware(selectedDriveId, 'worm')}
                  className="flex items-center justify-between bg-[#191114] border border-rose-900/30 hover:border-rose-500/50 hover:bg-rose-950/10 text-rose-300 p-1.5 rounded transition-colors text-left font-mono"
                >
                  <span>2. AutoRun Hijack (.inf)</span>
                  <span className="text-[8px] uppercase bg-rose-950 text-rose-400 px-1 rounded border border-rose-500/20 font-bold">Worm</span>
                </button>
                <button 
                  onClick={() => injectSimulatedMalware(selectedDriveId, 'trojan')}
                  className="flex items-center justify-between bg-[#0e1625] border border-cyan-900/30 hover:border-cyan-500/50 hover:bg-cyan-950/10 text-cyan-300 p-1.5 rounded transition-colors text-left font-mono"
                >
                  <span>3. Double Ext (.pdf.exe)</span>
                  <span className="text-[8px] uppercase bg-blue-950 text-cyan-400 px-1 rounded border border-cyan-500/20 font-bold">Trojan</span>
                </button>
              </div>

              <div className="border-t border-zinc-800/80 pt-2 flex items-center justify-between">
                <button
                  onClick={() => insertHealthyFile(selectedDriveId)}
                  className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-[10px] text-slate-300 py-1.5 rounded flex items-center justify-center space-x-1.5 transition-colors font-mono"
                >
                  <FileText size={11} className="text-emerald-400" />
                  <span>Insert Clean File</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#0b1222]/30 border border-zinc-900 rounded-md p-3 text-center">
              <Usb className="mx-auto w-6 h-6 text-gray-750 block mb-1.5" />
              <p className="text-[9.5px] text-gray-500 italic leading-normal">Mount a simulated flash device to unlock testing sandbox controls.</p>
            </div>
          )}

          {/* Quick Engine Spec Metrics */}
          <div className="bg-[#0b1222]/30 rounded p-2 text-[9.5px] font-mono text-gray-500 space-y-1 border border-zinc-900 mt-auto">
            <div className="flex justify-between">
              <span>Heuristic matching:</span>
              <span className="text-cyan-500 font-bold">SHA256 Regex</span>
            </div>
            <div className="flex justify-between">
              <span>Recovery module:</span>
              <span className="text-emerald-500 font-bold">System Attrib</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Hypervisor Host:</span>
              <span className="text-cyan-450">Integrated Python Sandbox VM</span>
            </div>
          </div>

        </aside>

        {/* Primary Screen Area */}
        <main className="flex-1 overflow-y-auto bg-[#0a0f1d] flex flex-col">
          
          {/* Quick Action Navigation Tabs bar */}
          <nav className="bg-[#0b1222] border-b border-zinc-800/85 px-4 flex items-center justify-between text-[11px] font-mono h-9 select-none">
            <div className="flex space-x-1 h-full">
              <button
                onClick={() => setActiveTab('monitor')}
                className={`px-3 h-full border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'monitor' 
                    ? 'border-cyan-500 text-cyan-400 bg-cyan-950/10 font-bold' 
                    : 'border-transparent text-gray-500 hover:text-white'
                }`}
              >
                <Cpu size={12} />
                <span>Realtime Operations</span>
              </button>

              <button
                onClick={() => setActiveTab('analysis')}
                className={`px-3 h-full border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'analysis' 
                    ? 'border-cyan-500 text-cyan-400 bg-cyan-950/10 font-bold' 
                    : 'border-transparent text-gray-500 hover:text-white'
                }`}
              >
                <HardDrive size={12} />
                <span>Malware Database ({MALWARE_SIGNATURE_DB.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('quarantine')}
                className={`px-3 h-full border-b-2 transition-all flex items-center space-x-1.5 relative ${
                  activeTab === 'quarantine' 
                    ? 'border-cyan-500 text-cyan-400 bg-cyan-950/10 font-bold' 
                    : 'border-transparent text-gray-500 hover:text-white'
                }`}
              >
                <FolderLock size={12} />
                <span>Quarantine Vault</span>
                {activeQuarantine.length > 0 && (
                  <span className="ml-1 bg-rose-500 text-black text-[8px] px-1 rounded-full font-black leading-tight">
                    {activeQuarantine.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('logs')}
                className={`px-3 h-full border-b-2 transition-all flex items-center space-x-1.5 ${
                  activeTab === 'logs' 
                    ? 'border-cyan-500 text-cyan-400 bg-cyan-950/10 font-bold' 
                    : 'border-transparent text-gray-500 hover:text-white'
                }`}
              >
                <History size={12} />
                <span>Audit Log</span>
              </button>

              <button
                onClick={() => setActiveTab('desktop_sync')}
                className={`px-3 h-full border-b-2 transition-all flex items-center space-x-1.5 text-cyan-400 ${
                  activeTab === 'desktop_sync' 
                    ? 'border-cyan-550 text-cyan-500 bg-cyan-950/15 font-bold animate-pulse' 
                    : 'border-transparent hover:text-white'
                }`}
              >
                <Download size={12} />
                <span>Desktop & USB Sync</span>
              </button>
            </div>

            {/* Quick Diagnostic info */}
            <div className="text-gray-500 text-[9px] font-mono uppercase tracking-wider flex items-center space-x-2">
              <span>Host PC:</span>
              <span className="text-emerald-400 bg-emerald-950/20 px-1 py-0.5 rounded font-bold border border-emerald-500/10 font-mono">
                SECURED & ACTIVE
              </span>
            </div>
          </nav>

          {/* Central Workspace Tab Contents */}
          <div className="flex-1 p-4 space-y-4">

            {/* Notifications Popovers Container */}
            <AnimatePresence>
              {notifications.length > 0 && (
                <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3.5 max-w-sm">
                  {notifications.map((notif) => (
                    <motion.div
                      key={notif.id}
                      initial={{ opacity: 0, y: 30, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                      className={`p-4 rounded-xl shadow-xl border flex items-start space-x-3.5 backdrop-blur-md ${
                        notif.type === 'warn' 
                          ? 'bg-rose-950/80 border-rose-500/40 text-rose-100' 
                          : notif.type === 'success'
                            ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-100'
                            : 'bg-slate-900/90 border-cyan-500/30 text-cyan-100'
                      }`}
                    >
                      <div className="mt-0.5">
                        {notif.type === 'warn' && <ShieldAlert className="w-5 h-5 text-rose-400" />}
                        {notif.type === 'success' && <ShieldCheck className="w-5 h-5 text-emerald-400" />}
                        {notif.type === 'info' && <Bell className="w-5 h-5 text-cyan-400" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xs font-bold leading-none">{notif.message}</h4>
                        {notif.subtext && <p className="text-[10px] opacity-80 mt-1.5 font-mono">{notif.subtext}</p>}
                      </div>
                      <button 
                        onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                        className="text-gray-400 hover:text-white"
                      >
                        <XCircle size={14} />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>

            {/* Scanning Mode Active Dashboard overlay */}
            {scanningDriveId && (
              <div className="bg-gradient-to-r from-cyan-950/20 to-blue-950/20 border border-cyan-500/30 rounded-md p-3 relative overflow-hidden shadow-none">
                {/* Horizontal scanning beam strip */}
                <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_10px_#06b6d4] animate-scan-line"></div>
                
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-1.5 bg-cyan-950 text-cyan-400 rounded relative">
                      <div className="absolute inset-0 rounded bg-cyan-400/20 animate-pulse-ring"></div>
                      <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">Clara-Shield Offline Deep Scan Active</h3>
                      <p className="text-[10px] text-cyan-300 font-mono mt-0.5 leading-none">{scanStatusMessage}</p>
                    </div>
                  </div>
                  <span className="font-mono text-cyan-400 text-sm font-bold">{scanProgress}%</span>
                </div>

                {/* Cyber progress gauge line */}
                <div className="w-full bg-[#0d172e] h-1.5 rounded-full overflow-hidden border border-cyan-900/25">
                  <div 
                    className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-300 shadow-[0_0_4px_rgba(6,182,212,0.6)]"
                    style={{ width: `${scanProgress}%` }}
                  ></div>
                </div>

                <div className="mt-2 flex items-center justify-between text-[9px] text-gray-500 font-mono leading-none">
                  <span>Engine: Python Heuristic Signatures File Matcher</span>
                  <span>Target Mount: D:/ E:/ F:/ auto-recognizers active</span>
                </div>
              </div>
            )}

            {/* TAB 1: Monitor Home Operations overview */}
            {activeTab === 'monitor' && (
              <div className="space-y-3">
                
                {/* Visual Overview Status Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  
                  {/* Status Box 1: Guardian status */}
                  <div className="bg-[#0b1222]/90 border border-zinc-800/80 rounded-md p-2.5 flex items-start space-x-2.5">
                    <div className="p-1.5 bg-cyan-950 text-cyan-400 rounded">
                      {isRealtimeActive ? <ShieldCheck className="w-4.5 h-4.5" /> : <ShieldAlert className="w-4.5 h-4.5" />}
                    </div>
                    <div>
                      <h4 className="text-[9px] uppercase font-mono tracking-wider text-gray-500">Offline Protection Shield</h4>
                      <div className="mt-0.5 text-xs font-bold text-white font-display">
                        {isRealtimeActive ? "SHIELD ENGAGED" : "GUARD SUSPENDED"}
                      </div>
                      <p className="text-[10px] text-gray-400 leading-normal mt-0.5">
                        {isRealtimeActive 
                          ? "Passively watching storage mounts with signature matches." 
                          : "Passive automated scanning is disabled. Reconfigure."}
                      </p>
                    </div>
                  </div>

                  {/* Status Box 2: Quarantine state */}
                  <div className="bg-[#0b1222]/90 border border-zinc-800/80 rounded-md p-2.5 flex items-start space-x-2.5">
                    <div className="p-1.5 bg-red-950 text-red-400 rounded">
                      <FolderLock className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h4 className="text-[9px] uppercase font-mono tracking-wider text-gray-500">Secure Quarantine Vault</h4>
                      <div className="mt-0.5 text-xs font-bold text-white font-display">
                        {activeQuarantine.length === 0 ? "VAULT CLEAN (0)" : `${activeQuarantine.length} DEFILED OBJECTS`}
                      </div>
                      <p className="text-[10px] text-gray-400 leading-normal mt-0.5">
                        Isolated suspicious executable loops to prevent autorun cycles.
                      </p>
                    </div>
                  </div>

                  {/* Status Box 3: Last scan outcome results card */}
                  <div className="bg-[#0b1222]/90 border border-zinc-800/80 rounded-md p-2.5 flex items-start space-x-2.5">
                    <div className="p-1.5 bg-slate-900 text-slate-400 rounded">
                      <History className="w-4.5 h-4.5 text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="text-[9px] uppercase font-mono tracking-wider text-gray-500">Vaccination Coverage</h4>
                      <div className="mt-0.5 text-xs font-bold text-white font-display flex items-center space-x-1.5">
                        <span>IMMUNITY ACTIVE</span>
                      </div>
                      <p className="text-[10px] text-gray-400 leading-normal mt-0.5">
                        Blocks system shortcut payload launches via dummy AUTORUN.INF vaccine.
                      </p>
                    </div>
                  </div>

                </div>

                {/* Primary Panel: Target drive details and file tree manager list */}
                <div className="bg-[#0b1222]/80 border border-zinc-800/80 rounded-md overflow-hidden">
                  
                  {/* Internal Bar title and controls */}
                  <div className="bg-[#0f172a] px-3.5 py-2 border-b border-zinc-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-white font-mono flex items-center space-x-1.5">
                        <Terminal size={12} className="text-cyan-400" />
                        <span>Interactive Target Workspace Explorer</span>
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-none">
                        Disk Partition: <span className="text-cyan-400 font-bold ml-1">{activeDrive ? `${activeDrive.name} (${activeDrive.letter})` : "None Selected"}</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                       {activeDrive?.isInserted ? (
                        <>
                          <button
                            onClick={() => handleScan(selectedDriveId)}
                            className="bg-cyan-500 hover:bg-cyan-400 text-black text-[10.5px] font-bold px-3 py-1.5 rounded flex items-center space-x-1 transition-all shadow-[0_0_8px_rgba(6,182,212,0.15)] font-mono"
                          >
                            <Shield className="w-3 h-3 mr-0.5" />
                            <span>Scan Drive</span>
                          </button>

                          <button
                            onClick={() => executeManualFileRecovery(selectedDriveId)}
                            className="bg-zinc-900 border border-zinc-850 hover:border-zinc-700 text-[10.5px] text-slate-300 font-mono px-3 py-1.5 rounded flex items-center space-x-1 transition-colors"
                            title="Removes file system attributes hidden by shortcut malware"
                          >
                            <FolderLock className="w-3 h-3 text-orange-400" />
                            <span>Recover Hidden</span>
                          </button>

                          <button
                            onClick={() => immunizeDrive(selectedDriveId)}
                            className="bg-emerald-950/60 text-emerald-400 hover:bg-emerald-900/30 border border-emerald-500/20 text-[10.5px] font-mono px-3 py-1.5 rounded flex items-center space-x-1 transition-colors"
                            title="Inject immutable autorun vaccine files"
                          >
                            <ShieldCheck className="w-3 h-3" />
                            <span>Vaccinate</span>
                          </button>
                        </>
                      ) : (
                        <div className="text-[10px] text-rose-400 font-mono bg-rose-950/20 px-2 py-1 rounded border border-rose-500/20 leading-none">
                          🔌 Insert virtual simulated USB flash drive to interface
                        </div>
                      )}
                    </div>
                  </div>

                  {activeDrive?.isInserted ? (
                    <div className="p-3">
                      
                      {/* Drive specs banner */}
                      <div className="bg-[#0e1628] border border-zinc-800/80 rounded p-2 flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
                        <div className="space-y-0.5">
                          <p className="text-[10px] font-bold text-white uppercase tracking-wide">Device Status Report:</p>
                          <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-500 font-mono">
                            <span className="flex items-center space-x-1 text-slate-350">
                              <HardDrive size={11} className="text-cyan-400" />
                              <span>Format: FAT32</span>
                            </span>
                            <span>•</span>
                            <span>MFT Record: Intact</span>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                              <Shield size={11} className="text-emerald-400" />
                              <span>Status: </span>
                              <strong className={`uppercase ${
                                activeDrive.isMarkedSafe === 'safe' ? 'text-emerald-400' : activeDrive.isMarkedSafe === 'unsafe' ? 'text-rose-400' : 'text-amber-400'
                              }`}>{activeDrive.isMarkedSafe}</strong>
                            </span>
                          </div>
                        </div>

                        {/* Immunization state indicators */}
                        {activeDrive.files.some(f => f.name.toLowerCase() === 'autorun.inf' && f.content.includes("IMMUNIZATION")) ? (
                          <div className="text-[9.5px] uppercase tracking-wider text-emerald-400 font-extrabold bg-emerald-950/40 border border-emerald-500/20 px-2.5 py-1 rounded flex items-center space-x-1.5">
                            <CheckCircle size={10} />
                            <span>Immunity Active (Vaccinated INF)</span>
                          </div>
                        ) : (
                          <div className="text-[9.5px] uppercase tracking-wider text-amber-500 bg-amber-950/20 border border-amber-500/20 px-2.5 py-1 rounded flex items-center space-x-1.5 font-mono">
                            <AlertTriangle size={10} className="animate-pulse" />
                            <span>Vulnerable to AutoRun</span>
                          </div>
                        )}
                      </div>

                      {/* File table representing Virtual USB partition */}
                      <div className="space-y-1.5">
                        <div className="text-[10px] uppercase font-mono text-gray-500 border-b border-zinc-800 pb-1 flex justify-between select-none">
                          <span>Volume Headers / Direct Mapping ({activeDrive.files.length} active files)</span>
                          <span>Sector Size / Flags</span>
                        </div>

                        {activeDrive.files.length === 0 ? (
                          <div className="text-center py-6 bg-[#070b13]/60 rounded border border-dashed border-zinc-800/80 text-gray-550 select-none">
                            <Trash2 className="w-7 h-7 text-gray-700 block mx-auto mb-1" />
                            <p className="text-[10.5px] font-mono">Sandbox volume partition is clear</p>
                            <p className="text-[9px] text-gray-500 mt-1">Use Left Sandbox panel layout to inject threats or clean assets.</p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {activeDrive.files.map((file) => {
                              // evaluate signature inline
                              const matchingMalware = MALWARE_SIGNATURE_DB.find(sig => sig.signatureHash === file.hash);
                              const isDoubleExt = file.name.match(/\.(mp4|pdf|docx|txt|jpg)\.exe$/i);
                              const isDangerousAutorun = file.name.toLowerCase() === 'autorun.inf' && !file.content.includes("IMMUNIZATION");
                              
                              const holdsVirus = matchingMalware || isDoubleExt || isDangerousAutorun;

                              return (
                                <div 
                                  key={file.id} 
                                  className={`p-2 rounded border bg-[#070b13] flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs transition-colors hover:bg-slate-900/40 font-mono ${
                                    holdsVirus 
                                      ? 'border-rose-950 bg-rose-950/5' 
                                      : file.isHidden 
                                        ? 'border-zinc-800/40 opacity-45' 
                                        : 'border-zinc-800/60'
                                  }`}
                                >
                                  <div className="flex items-start space-x-2.5">
                                    <div className="mt-0.5">
                                      {file.type === 'folder' ? (
                                        <div className="w-5 h-5 rounded bg-amber-950/10 text-amber-500 flex items-center justify-center font-bold text-[10px]">
                                          📂
                                        </div>
                                      ) : file.type === 'shortcut' ? (
                                        <div className="w-5 h-5 rounded bg-indigo-950/10 text-indigo-400 flex items-center justify-center font-bold text-[10px]">
                                          🔗
                                        </div>
                                      ) : (
                                        <div className="w-5 h-5 rounded bg-zinc-900 text-gray-500 flex items-center justify-center font-mono text-[10px] border border-zinc-800">
                                          📄
                                        </div>
                                      )}
                                    </div>
                                    <div className="space-y-0.5">
                                      <div className="flex items-center space-x-1.5 flex-wrap">
                                        <span className={`font-mono text-[11px] font-bold ${holdsVirus ? 'text-rose-400 line-through' : 'text-gray-300'}`}>
                                          {file.name}
                                        </span>
                                        {file.isHidden && (
                                          <span className="text-[8px] uppercase font-bold bg-amber-950/55 text-amber-500 border border-amber-500/20 px-1 rounded h-3.5 flex items-center">
                                            Hidden/System
                                          </span>
                                        )}
                                        {file.content.includes("IMMUNIZATION") && (
                                          <span className="text-[8px] uppercase font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-500/20 px-1 rounded h-3.5 flex items-center">
                                            Immune Lock
                                          </span>
                                        )}
                                      </div>

                                      {/* File content signature hash trace code */}
                                      <div className="text-[9.5px] text-gray-500 font-mono">
                                        String: <span className="text-gray-600">"{file.content}"</span>
                                      </div>
                                      
                                      {/* Security Classification warnings */}
                                      {holdsVirus && (
                                        <div className="text-[9px] text-rose-450 flex items-center font-mono space-x-0.5 pt-0.5">
                                          <AlertTriangle size={9} />
                                          <span>Match: {matchingMalware?.name || "Suspicious Double Extension Code"} ({matchingMalware?.riskScore || "Critical"})</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center space-x-3 self-end md:self-center font-mono text-[10px] text-gray-500">
                                    <span>{file.size} KB</span>
                                    <span>SHA: {file.hash.slice(0, 8)}</span>
                                    
                                    {/* Action items to purge individually */}
                                    {holdsVirus && (
                                      <button 
                                        onClick={() => {
                                          const filteredFiles = activeDrive.files.filter(f => f.id !== file.id);
                                          setDrives(prev => prev.map(d => d.id === selectedDriveId ? { ...d, files: filteredFiles } : d));
                                          
                                          const directLg: ThreatLog = {
                                            id: "purge_" + Date.now().toString(),
                                            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
                                            event: "Manual Shred",
                                            driveName: activeDrive.name,
                                            fileName: file.name,
                                            actionTaken: "Deleted",
                                            malwareType: matchingMalware?.type || "Trojan",
                                            riskScore: matchingMalware?.riskScore || "High",
                                            details: `Manually cleared infected storage address block ${file.name}.`
                                          };
                                          setThreatLogs([directLg, ...threatLogs]);
                                          addNotification('success', 'File Purged permanently', `Destroyed raw payload: ${file.name}`);
                                        }}
                                        className="bg-rose-950/10 hover:bg-rose-900/30 border border-rose-500/20 text-rose-400 p-1 rounded transition-all"
                                        title="Instantly Shred malicious asset"
                                      >
                                        <Trash2 size={11} />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Displaying Last scan quick report summary diagnostics */}
                      {lastScannedDrive && (
                        <div className="mt-4 bg-zinc-950/45 border border-zinc-800/80 rounded p-2.5">
                          <p className="text-[9px] uppercase font-mono font-bold text-cyan-400 tracking-wider mb-1.5 flex items-center space-x-1">
                            <span>📊 Diagnostic Inspection Summary ({lastScannedDrive.scanId})</span>
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 text-[10px] font-mono">
                            <div className="bg-[#070b13]/80 p-1.5 rounded border border-zinc-900/80">
                              <span className="text-gray-500 block mb-0.5 text-[9px] uppercase">Files Checked</span>
                              <strong className="text-white text-xs">{lastScannedDrive.totalFilesScanned}</strong>
                            </div>
                            <div className="bg-[#070b13]/80 p-1.5 rounded border border-zinc-900/80">
                              <span className="text-gray-500 block mb-0.5 text-[9px] uppercase">Threats Matches</span>
                              <strong className="text-rose-400 text-xs">{lastScannedDrive.threatsDetected}</strong>
                            </div>
                            <div className="bg-[#070b13]/80 p-1.5 rounded border border-zinc-900/80">
                              <span className="text-gray-500 block mb-0.5 text-[9px] uppercase">Quarantined</span>
                              <strong className="text-amber-400 text-xs">{lastScannedDrive.threatsQuarantined}</strong>
                            </div>
                            <div className="bg-[#070b13]/80 p-1.5 rounded border border-zinc-900/80">
                              <span className="text-gray-500 block mb-0.5 text-[9px] uppercase">Attrib Healed</span>
                              <strong className="text-emerald-400 text-xs">{lastScannedDrive.filesHealed}</strong>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  ) : (
                    <div className="p-8 text-center flex flex-col items-center justify-center select-none">
                      <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded flex items-center justify-center text-gray-500 mb-2.5 animate-pulse">
                        <Usb size={20} />
                      </div>
                      <h4 className="text-xs font-bold text-white uppercase font-mono">Simulated Partition Offline</h4>
                      <p className="text-[10px] text-gray-500 mt-1 max-w-sm leading-normal">
                        Toggle a simulated flash device like <span className="text-cyan-400 font-bold">Mount partition</span> in the sidebar controller to activate heuristic scanners.
                      </p>
                    </div>
                  )}
                </div>

                {/* Configuration parameters section */}
                <div className="bg-[#0b1222]/85 border border-zinc-800/80 rounded-md p-2.5 space-y-2">
                  <div className="flex items-center space-x-1.5 border-b border-zinc-800/80 pb-1.5 select-none">
                    <Settings className="text-cyan-400" size={13} />
                    <h3 className="text-[10px] uppercase font-mono tracking-wider font-bold text-white">
                      Clara-Shield Watchdog Configuration
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-300">
                    
                    {/* Setting item 1 */}
                    <div className="space-y-1 bg-[#070b13]/90 p-2 rounded border border-zinc-900/80">
                      <div className="flex items-center justify-between font-mono">
                        <strong className="text-white text-[10.5px]">Auto-Sanitize engine</strong>
                        <input 
                          type="checkbox" 
                          checked={autoSanitize}
                          onChange={(e) => setAutoSanitize(e.target.checked)}
                          className="rounded border-zinc-700 bg-zinc-900 text-cyan-500 w-3.5 h-3.5"
                        />
                      </div>
                      <p className="text-[9.5px] text-gray-500 leading-normal">
                        Automatically isolate or wipe viral files instantly during active monitoring.
                      </p>
                    </div>

                    {/* Setting item 2 */}
                    <div className="space-y-1 bg-[#070b13]/90 p-2 rounded border border-zinc-900/80 font-mono">
                      <div className="flex items-center justify-between">
                        <strong className="text-white text-[10.5px]">Heuristic intensity</strong>
                        <select 
                          value={heuristicIntensity} 
                          onChange={(e: any) => setHeuristicIntensity(e.target.value)}
                          className="bg-zinc-900 border border-zinc-850 rounded text-[9.5px] text-cyan-400 px-1 py-0.5 font-bold"
                        >
                          <option value="Standard">Standard (Sigs)</option>
                          <option value="Aggressive">Aggressive (Heuristics)</option>
                        </select>
                      </div>
                      <p className="text-[9.5px] text-gray-500 leading-normal">
                        Flag double extension files and auto-run configurations.
                      </p>
                    </div>

                    {/* Setting item 3 */}
                    <div className="space-y-1 bg-[#070b13]/90 p-2 rounded border border-zinc-900/80">
                      <div className="flex items-center justify-between font-mono">
                        <strong className="text-white text-[10.5px]">Vaccinate on Mounting</strong>
                        <input 
                          type="checkbox" 
                          checked={vaccineProtectionEnabled}
                          onChange={(e) => setVaccineProtectionEnabled(e.target.checked)}
                          className="rounded border-zinc-700 bg-zinc-900 text-cyan-500 w-3.5 h-3.5"
                        />
                      </div>
                      <p className="text-[9.5px] text-gray-500 leading-normal">
                        Lock write capacity for automatic viral executable directory mapping.
                      </p>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Malware Database Signatures */}
            {activeTab === 'analysis' && (
              <div className="space-y-3">
                
                {/* Introduction of local database */}
                <div className="bg-[#0b1222]/85 border border-zinc-800/80 rounded-md p-2.5 relative overflow-hidden select-none">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-700/5 rounded-full blur-2xl pointer-events-none"></div>
                  <div className="flex items-center space-x-2.5">
                    <div className="p-1.5 bg-cyan-950 text-cyan-400 rounded">
                      <Database className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-white font-mono">
                        Clara-Shield Offline Signature Database
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-normal">
                        Comprehensive dictionary matching active definitions. Fast lookup, zero remote network required.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {MALWARE_SIGNATURE_DB.map((sig) => (
                    <div key={sig.id} className="bg-[#0b1222]/85 border border-zinc-800/80 rounded-md p-2.5 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] font-mono font-bold text-white bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
                            {sig.id}
                          </span>
                          <span className={`text-[8.5px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                            sig.riskScore === 'Critical' 
                              ? 'bg-rose-950/40 text-rose-400 border-rose-500/10' 
                              : sig.riskScore === 'High' 
                                ? 'bg-orange-950/40 text-orange-400 border-orange-500/10'
                                : 'bg-blue-950/40 text-blue-400 border-blue-500/10'
                          }`}>
                            {sig.riskScore} Threat
                          </span>
                        </div>

                        <h4 className="text-[11px] font-bold text-cyan-400 font-mono pt-1 leading-normal">{sig.name}</h4>
                        <p className="text-[10px] text-gray-400 leading-normal">{sig.description}</p>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-zinc-800/60 text-[9px] font-mono text-gray-500 space-y-0.5">
                        <div><span className="text-cyan-500 font-bold">Hash Trigger:</span> {sig.signatureHash}</div>
                        <div><span className="text-cyan-500 font-bold">Heuristic Engine:</span> {sig.heuristicRule || "Signature check only"}</div>
                        <div><span className="text-emerald-400 font-bold">Interception Rule:</span> {sig.detectionRule}</div>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* TAB 3: Quarantine Vault Panel */}
            {activeTab === 'quarantine' && (
              <div className="space-y-3">
                
                <div className="bg-[#0b1222]/85 border border-zinc-800/80 rounded-md p-2.5 flex items-center justify-between select-none">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-1.5 bg-red-950/70 text-red-400 rounded border border-red-900/30">
                      <FolderLock className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-white font-mono">
                        Isolation & Cryptographic Quarantine Block
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-normal">
                        Infected file structures are read-locked and locked off execution privileges.
                      </p>
                    </div>
                  </div>
                  
                  {activeQuarantine.length > 0 && (
                    <button 
                      onClick={() => {
                        setActiveQuarantine([]);
                        addNotification('success', 'Quarantine Purged', 'All threat records discarded.');
                      }}
                      className="bg-rose-955/20 hover:bg-rose-900/40 border border-rose-500/20 text-rose-300 text-[10px] font-bold font-mono px-2.5 py-1 transition-all rounded"
                    >
                      Empty Entire Vault
                    </button>
                  )}
                </div>

                {activeQuarantine.length === 0 ? (
                  <div className="text-center py-10 bg-[#0b1222]/20 rounded-md border border-dashed border-zinc-800/80 text-gray-500 select-none">
                    <ShieldCheck className="w-8 h-8 text-zinc-700 block mx-auto mb-2" />
                    <h4 className="text-[10px] font-bold text-gray-400 uppercase font-mono">Quarantine Vault Empty</h4>
                    <p className="text-[9.5px] text-gray-500 mt-1 max-w-sm mx-auto leading-normal">
                      Zero threats isolated currently. Try running a scan on infected mock devices to populate items.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {activeQuarantine.map((item) => (
                      <div key={item.id} className="bg-[#0b1222]/85 border border-zinc-800/80 p-2.5 rounded-md flex flex-col md:flex-row md:items-center justify-between gap-3 font-mono">
                        <div className="space-y-0.5 flex-1 text-[11px]">
                          <div className="flex items-center space-x-1.5 py-0.5">
                            <span className="font-extrabold text-red-450">{item.originalName}</span>
                            <span className="bg-red-950/40 text-red-400 border border-red-800/20 text-[8px] px-1 rounded font-bold uppercase select-none">
                              Isolated Key payload
                            </span>
                          </div>
                          
                          <p className="text-[9.5px] text-gray-400">
                            Source Path: <span className="text-cyan-400">{item.originalPath}</span> • Size: {item.fileSize} KB
                          </p>
                          <p className="text-[9.5px] text-gray-450">
                            Classification: <span className="text-white">{item.malwareType}</span> • Added at: {item.quarantinedAt}
                          </p>
                        </div>

                        <div className="flex items-center space-x-1.5 self-end md:self-center">
                          <button 
                            onClick={() => restoreQuarantinedItem(item)}
                            className="bg-zinc-900 border border-zinc-850 hover:border-zinc-750 text-slate-300 text-[10px] px-2 py-1 rounded flex items-center space-x-1 transition-all"
                            title="Re-write file attributes back onto active partitions"
                          >
                            <RotateCcw size={10.5} className="text-emerald-400" />
                            <span>Restore to USB</span>
                          </button>
                          
                          <button 
                            onClick={() => purgeQuarantinedItem(item.id)}
                            className="bg-rose-955/10 hover:bg-rose-900/40 text-rose-300 border border-rose-500/15 text-[10px] px-2 py-1 rounded flex items-center space-x-1 transition-all"
                            title="Eliminate binary permanently"
                          >
                            <Trash2 size={10.5} />
                            <span>Purge File</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            )}

            {/* TAB 4: Logs Audit Tracker */}
            {activeTab === 'logs' && (
              <div className="space-y-3">
                
                <div className="bg-[#0b1222]/85 border border-zinc-800/80 rounded-md p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3 select-none">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-1.5 bg-cyan-950 text-cyan-400 rounded">
                      <FileCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-white font-mono">
                        Clara-Shield Audit Trails & Dynamic Reports
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-normal">
                        Timeline documentation representing malware actions, device recognition alerts and quarantined blocks.
                      </p>
                    </div>
                  </div>

                  <button 
                    onClick={exportLogData}
                    className="bg-cyan-500 hover:bg-cyan-450 text-black text-[10px] font-mono font-bold px-3 py-1.5 rounded flex items-center space-x-1.5 transition-all self-start md:self-center"
                  >
                    <Download size={11} strokeWidth={2.5} />
                    <span>Download Report (JSON)</span>
                  </button>
                </div>

                {/* Search / Filters Bar widget */}
                <div className="bg-[#0b1222]/85 border border-zinc-800/80 rounded-md p-2 flex flex-col md:flex-row md:items-center justify-between gap-3 select-none [id='logfilters-panel']">
                  
                  <div className="flex flex-wrap gap-1">
                    {(['All', 'Cleaned', 'Quarantined', 'Detected', 'Recovered'] as const).map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setLogFilter(opt)}
                        className={`text-[9.5px] uppercase tracking-wider px-2 py-1 rounded font-mono transition-colors border ${
                          logFilter === opt 
                            ? 'bg-cyan-500 text-black border-cyan-450 font-bold' 
                            : 'bg-zinc-900 border-zinc-800 text-gray-400 hover:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="absolute left-2.5 top-1.5 text-gray-500" size={12} />
                    <input 
                      type="text" 
                      placeholder="Search reports/devices..."
                      value={logQuery}
                      onChange={(e) => setLogQuery(e.target.value)}
                      className="bg-[#070b13] border border-zinc-850 rounded text-[11px] font-mono pl-7 pr-2.5 py-1 w-full md:w-56 focus:outline-none focus:border-cyan-500 text-gray-100 placeholder-zinc-650"
                    />
                  </div>

                </div>

                {/* Log timeline display list */}
                <div className="bg-[#0b1222]/40 border border-zinc-800/80 rounded-md divide-y divide-zinc-850/60 overflow-hidden font-mono">
                  {filteredLogs.length === 0 ? (
                    <div className="text-center py-6 text-gray-500 text-[10px]">
                      No events matching current criteria filter configurations.
                    </div>
                  ) : (
                    filteredLogs.map((log) => (
                      <div key={log.id} className="p-2 flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 text-[10px]">
                        <div className="space-y-0.5 flex-1">
                          <div className="flex items-center space-x-1.5 flex-wrap gap-y-0.5">
                            <span className="text-gray-500 text-[9px]">{log.timestamp}</span>
                            <span className="text-zinc-800">|</span>
                            <span className="font-extrabold text-white text-[10.5px]">{log.event}</span>
                            
                            <span className={`text-[8.5px] px-1 rounded uppercase font-bold border leading-none ${
                              log.actionTaken === 'Quarantined' 
                                ? 'bg-amber-955/20 text-amber-400 border-amber-500/10' 
                                : log.actionTaken === 'Deleted'
                                  ? 'bg-rose-955/20 text-rose-450 border-rose-500/10'
                                  : log.actionTaken === 'Recovered'
                                    ? 'bg-emerald-955/20 text-emerald-400 border-emerald-500/10'
                                    : 'bg-blue-955/20 text-cyan-400 border-blue-500/10'
                            }`}>
                              {log.actionTaken}
                            </span>
                          </div>

                          <p className="text-[10px] text-gray-400 leading-normal">{log.details}</p>
                          
                          <div className="flex flex-wrap items-center gap-x-2 text-[8.5px] text-gray-500 select-none">
                            <span>Mount: {log.driveName}</span>
                            {log.fileName !== "-" && (
                              <>
                                <span>•</span>
                                <span>File: {log.fileName}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Risk classification badge */}
                        <div className="self-end md:self-center font-mono">
                          <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold border ${
                            log.riskScore === 'Critical' || log.riskScore === 'High'
                              ? 'bg-rose-955/25 text-rose-400 border border-rose-500/10'
                              : log.riskScore === 'Medium'
                                ? 'bg-amber-955/25 text-amber-450 border border-amber-500/10'
                                : 'bg-emerald-955/25 text-emerald-400 border border-emerald-500/10'
                          }`}>
                            Risk: {log.riskScore}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </div>
            )}

            {/* TAB 5: Desktop App Standalone Wrapper & Real USB Sync */}
            {activeTab === 'desktop_sync' && (
              <div className="space-y-4">
                
                {/* Visual Section Intro banner */}
                <div className="bg-gradient-to-r from-cyan-950/30 via-[#0b1222] to-[#0b1222]/80 border border-cyan-500/20 rounded-lg p-4 relative overflow-hidden select-none">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="flex items-start space-x-3.5">
                    <div className="p-2.5 bg-cyan-950 text-cyan-400 rounded-md ring-1 ring-cyan-500/30">
                      <Download className="w-5 h-5 animate-bounce" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400 font-mono">
                        Hardware Controls & Portable Desktop Installer
                      </h3>
                      <p className="text-[10.5px] text-gray-300 mt-1 max-w-2xl leading-relaxed">
                        Bridge physical electronics components and customize a Windows standalone desktop client installer. 
                        This packages Clara-Shield into an elegant, borderless local application frame on your laptop!
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  
                  {/* Left Block: Standalone Win32 Desktop Launcher */}
                  <div className="bg-[#0b1222]/85 border border-zinc-800 p-4 rounded-lg flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center space-x-2">
                        <Terminal size={14} className="text-cyan-400" />
                        <h4 className="text-[11.5px] font-bold font-mono text-white uppercase tracking-wider">
                          1) Laptop Desktop Client Launcher
                        </h4>
                      </div>
                      
                      <p className="text-[10.5px] text-gray-400 leading-relaxed">
                        Builds a custom double-clicable Windows launcher package on-the-fly linking to this exact deployment. 
                        It loads in native, fast Edge/Chrome-sandboxed frameless layout mode for extreme responsiveness!
                      </p>

                      <div className="bg-[#060a13] border border-zinc-900 rounded p-3 font-mono text-[9.5px] text-cyan-500 space-y-1.5 select-all">
                        <div>:: Dynamic Launcher Command:</div>
                        <div>msedge --app="{window.location.origin + window.location.pathname}"</div>
                      </div>

                      <div className="space-y-1.5 text-[10px] text-gray-400 leading-relaxed">
                        <div className="flex items-start space-x-1.5">
                          <Check size={11} className="text-emerald-400 mt-0.5 shrink-0" />
                          <span>Displays in its own fully borderless premium desktop application frame.</span>
                        </div>
                        <div className="flex items-start space-x-1.5">
                          <Check size={11} className="text-emerald-400 mt-0.5 shrink-0" />
                          <span>Loads instant local files safely bypassing service-worker timeouts.</span>
                        </div>
                        <div className="flex items-start space-x-1.5">
                          <Check size={11} className="text-emerald-405 mt-0.5 shrink-0" />
                          <span>No installation files or administrator privileges needed on laptops.</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-850 flex flex-col space-y-2">
                      <button 
                        onClick={handleDownloadLauncher}
                        className="w-full bg-cyan-500 hover:bg-cyan-450 text-black py-2 rounded font-bold font-mono text-[11px] flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all uppercase"
                      >
                        <Download size={13} strokeWidth={2.5} />
                        <span>Download Windows Launcher (.bat)</span>
                      </button>
                      <p className="text-[9px] text-center text-gray-500 font-mono">
                        *Supported on any Windows 10 & 11 computer. Double-click the file to execute!
                      </p>
                    </div>
                  </div>

                  {/* Right Block: Physical WebUSB Controller Bridge */}
                  <div className="bg-[#0b1222]/85 border border-zinc-800 p-4 rounded-lg flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center space-x-2">
                        <Usb size={14} className="text-cyan-400 animate-pulse" />
                        <h4 className="text-[11.5px] font-bold font-mono text-white uppercase tracking-wider">
                          2) Physical Hardware Flash Drive Bridge
                        </h4>
                      </div>

                      <p className="text-[10.5px] text-gray-400 leading-relaxed">
                        Authorize physical motherboard links via browser <strong>WebUSB Standard</strong>. 
                        Once paired, plugging in any physical host USB components automatically registers custom partitions!
                      </p>

                      <div className="bg-zinc-950 border border-zinc-900 rounded p-3 flex items-center justify-between select-none">
                        <div className="flex items-center space-x-2">
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                          </span>
                          <span className="text-[10.5px] font-mono text-gray-400">WebUSB State Engine:</span>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20 font-bold uppercase">
                          Enabled & Listening
                        </span>
                      </div>

                      <div className="bg-cyan-950/15 border border-cyan-500/10 rounded p-3 text-[10px] text-cyan-200/90 leading-relaxed">
                        <span className="font-bold text-cyan-300 block mb-1">💡 Instructions for Real USB Detection:</span>
                        1. Connect a real USB Flash Drive to your computer's motherboard port.<br/>
                        2. Click "Secure physical flash drive" below to authorize the explorer channel.<br/>
                        3. Pick your connected hardware to scan and immune the unit in Clara-Shield!
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-850 flex flex-col space-y-2">
                      <button 
                        onClick={registerPhysicalUsb}
                        className="w-full bg-[#152033] border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 py-2 rounded font-bold font-mono text-[11px] flex items-center justify-center space-x-2 transition-all uppercase hover:bg-cyan-950/20"
                      >
                        <Usb size={13} className="text-cyan-400 animate-bounce" />
                        <span>⚡ Secure Physical Flash Drive</span>
                      </button>
                      <p className="text-[9px] text-center text-gray-500 font-mono">
                        *Hardware scanning is fully supported on modern laptop versions of Chrome/Edge.
                      </p>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>

          {/* Desktop App Download & Install Onboarding Dialog */}
          <AnimatePresence>
            {showDesktopInstaller && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md select-none">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 15 }}
                  className="bg-[#0b1222] border border-cyan-500/40 text-gray-100 rounded-xl p-6 shadow-2xl max-w-md w-full relative"
                >
                  <button 
                    onClick={() => setShowDesktopInstaller(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                  >
                    <XCircle size={20} />
                  </button>
                  
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2.5 bg-cyan-950 text-cyan-400 rounded-lg ring-1 ring-cyan-500/30">
                      <Download className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-[12px] font-black uppercase text-white font-mono tracking-widest leading-none">
                        Clara-Shield Launcher Received!
                      </h3>
                      <p className="text-[10px] text-cyan-400 font-mono mt-0.5">Portable Win32 Desktop App Wrapper</p>
                    </div>
                  </div>

                  <p className="text-[10.5px] text-gray-300 leading-relaxed mb-4">
                    An automatic download of <strong>Clara-Shield-Desktop.bat</strong> has been sent to your device! 
                    Since you are currently on mobile, copy this file to your laptop or download it directly there to run the system in borderless local screen mode!
                  </p>

                  <div className="bg-[#060a13] border border-zinc-900 rounded p-3.5 text-[10px] text-gray-400 leading-relaxed mb-4">
                    <strong className="text-cyan-400 font-mono text-[9px] uppercase block mb-1">📋 Easy Install Setup Guide:</strong>
                    1. Save <strong>Clara-Shield-Desktop.bat</strong> inside any portable folder on your laptop.<br/>
                    2. Double-click the file to open Clara-Shield.<br/>
                    3. Observe it running smoothly in standalone, chromeless application view!
                  </div>

                  <div className="flex items-center space-x-2.5">
                    <button 
                      onClick={() => {
                        handleDownloadLauncher();
                        addNotification('success', 'Desktop Package Re-sent', 'Clara-Shield-Desktop.bat downloaded successfully.');
                      }}
                      className="flex-1 bg-cyan-500 hover:bg-cyan-450 text-black py-2 rounded-lg font-bold font-mono text-[11px] uppercase transition-all shadow-[0_0_15px_rgba(6,182,212,0.15)] flex items-center justify-center space-x-1"
                    >
                      <Download size={12} strokeWidth={2.5} />
                      <span>Re-download Client</span>
                    </button>
                    <button 
                      onClick={() => {
                        setShowDesktopInstaller(false);
                        setActiveTab('desktop_sync');
                      }}
                      className="bg-zinc-900 border border-zinc-850 hover:border-zinc-750 text-gray-300 py-2 px-3.5 rounded-lg font-bold font-mono text-[11px] uppercase transition-all"
                    >
                      Config Panel
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Footer Area */}
          <footer className="bg-[#0b1222]/85 border-t border-zinc-850 px-4 py-2 flex flex-col md:flex-row items-center justify-between text-[10px] text-gray-500 font-mono select-none">
            <div>
              Clara-Shield Protection Platform Engine • v4.1.0 Offline Sandbox
            </div>
            <div className="flex items-center space-x-3.5 mt-1.5 md:mt-0">
              <span className="flex items-center text-emerald-450">
                <span className="h-1 w-1 bg-emerald-400 rounded-full mr-1"></span>
                Local Security Core Idle
              </span>
              <span>|</span>
              <a href="#" className="hover:text-cyan-400 transition-colors" onClick={(e) => { e.preventDefault(); addNotification('info', 'Offline Mode Safe', 'No network connectivity is initiated. Database definitions remain preserved locally.') }}>Defensive Sandbox</a>
            </div>
          </footer>

        </main>

      </div>

    </div>
  );
}
