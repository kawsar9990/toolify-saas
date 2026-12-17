"use client";

import{
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export interface SubnetCalculationResult {
  valid: boolean;
  error?: string;
  normalizedCidr: string;
  cidrBits: number;
  ipAddress: string;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstUsableHost: string;
  lastUsableHost: string;
  totalAddresses: number;
  usableHosts: number;
  ipClass: string;
  ipBinary: string;
  maskBinary: string;
  networkBinary: string;
}

export interface UseIpSubnetCalculatorOptions {
  backHref?: string;
  isPro?: boolean;
  onUpgradeClick?: () => void;
}

function parseIpv4ToUint32(rawIp: string): number | null {
  const parts = rawIp.trim().split(".");
  if (parts.length !== 4) return null;

  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const num = Number(part);
    if (Number.isNaN(num) || num < 0 || num > 255) return null;
    result = (result << 8) | num;
  }

  return result >>> 0;
}

function uint32ToIpv4(value: number): string {
  const u = value >>> 0;
  return [
    (u >>> 24) & 255,
    (u >>> 16) & 255,
    (u >>> 8) & 255,
    u & 255,
  ].join(".");
}

function uint32ToDottedBinary(value: number): string {
  const u = value >>> 0;
  return [
    ((u >>> 24) & 255).toString(2).padStart(8, "0"),
    ((u >>> 16) & 255).toString(2).padStart(8, "0"),
    ((u >>> 8) & 255).toString(2).padStart(8, "0"),
    (u & 255).toString(2).padStart(8, "0"),
  ].join(".");
}

function getIpv4Class(firstOctet: number): string {
  if (firstOctet < 128) return "Class A";
  if (firstOctet < 192) return "Class B";
  if (firstOctet < 224) return "Class C";
  if (firstOctet < 240) return "Class D (Multicast)";
  return "Class E (Reserved)";
}

function calculateSubnet(
  ipInput: string,
  cidrInput: number
): SubnetCalculationResult {
  const cidrBits = Math.max(0, Math.min(32, Math.trunc(cidrInput)));
  const ipUint = parseIpv4ToUint32(ipInput);

  if (ipUint === null) {
    return {
      valid: false,
      error: "Enter a valid IPv4 address (for example: 192.168.1.10).",
      normalizedCidr: `/${cidrBits}`,
      cidrBits,
      ipAddress: ipInput.trim(),
      subnetMask: "-",
      wildcardMask: "-",
      networkAddress: "-",
      broadcastAddress: "-",
      firstUsableHost: "-",
      lastUsableHost: "-",
      totalAddresses: 0,
      usableHosts: 0,
      ipClass: "-",
      ipBinary: "-",
      maskBinary: "-",
      networkBinary: "-",
    };
  }

  const maskUint =
    cidrBits === 0 ? 0 : (0xffffffff << (32 - cidrBits)) >>> 0;
  const wildcardUint = (~maskUint) >>> 0;
  const networkUint = (ipUint & maskUint) >>> 0;
  const broadcastUint = (networkUint | wildcardUint) >>> 0;

  const totalAddresses = Math.pow(2, 32 - cidrBits);

  let firstUsableHost = "-";
  let lastUsableHost = "-";
  let usableHosts = 0;

  if (cidrBits === 32) {
    usableHosts = 1;
    firstUsableHost = uint32ToIpv4(networkUint);
    lastUsableHost = uint32ToIpv4(networkUint);
  } else if (cidrBits === 31) {
    usableHosts = 2;
    firstUsableHost = uint32ToIpv4(networkUint);
    lastUsableHost = uint32ToIpv4(broadcastUint);
  } else {
    usableHosts = Math.max(0, totalAddresses - 2);
    if (usableHosts > 0) {
      firstUsableHost = uint32ToIpv4((networkUint + 1) >>> 0);
      lastUsableHost = uint32ToIpv4((broadcastUint - 1) >>> 0);
    }
  }

  const ipStr = uint32ToIpv4(ipUint);
  const firstOctet = (ipUint >>> 24) & 255;

  return {
    valid: true,
    normalizedCidr: `${ipStr}/${cidrBits}`,
    cidrBits,
    ipAddress: ipStr,
    subnetMask: uint32ToIpv4(maskUint),
    wildcardMask: uint32ToIpv4(wildcardUint),
    networkAddress: uint32ToIpv4(networkUint),
    broadcastAddress: uint32ToIpv4(broadcastUint),
    firstUsableHost,
    lastUsableHost,
    totalAddresses,
    usableHosts,
    ipClass: getIpv4Class(firstOctet),
    ipBinary: uint32ToDottedBinary(ipUint),
    maskBinary: uint32ToDottedBinary(maskUint),
    networkBinary: uint32ToDottedBinary(networkUint),
  };
}

export function useIpSubnetCalculator(
  optionsOrBackHref:
    | UseIpSubnetCalculatorOptions
    | string = "/category/productivity"
) {
  const normalized = useMemo<UseIpSubnetCalculatorOptions>(() => {
    if (typeof optionsOrBackHref === "string") {
      return { backHref: optionsOrBackHref, isPro: false };
    }
    return {
      backHref: optionsOrBackHref.backHref ?? "/category/productivity",
      isPro: optionsOrBackHref.isPro ?? false,
      onUpgradeClick: optionsOrBackHref.onUpgradeClick,
    };
  }, [optionsOrBackHref]);

  const backHref = normalized.backHref ?? "/category/productivity";
  const isPro = normalized.isPro ?? false;
  const onUpgradeClick = normalized.onUpgradeClick;

  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientMountSnapshot,
    getServerMountSnapshot
  );

  const [ipInput, setIpInput] = useState<string>("192.168.1.10");
  const [cidrBits, setCidrBits] = useState<number>(24);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [paidModalOpen, setPaidModalOpen] = useState<boolean>(false);

  const openUpgradePrompt = useCallback(() => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    setPaidModalOpen(true);
  }, [onUpgradeClick]);

  const handleCidrChange = useCallback((nextCidr: number) => {
    if (Number.isNaN(nextCidr)) return;
    setCidrBits(Math.max(0, Math.min(32, Math.trunc(nextCidr))));
  }, []);

  const handleToggleAdvanced = useCallback(() => {
    if (!isPro) {
      openUpgradePrompt();
      return;
    }
    setShowAdvanced((prev) => !prev);
  }, [isPro, openUpgradePrompt]);

  const subnet = useMemo(
    () => calculateSubnet(ipInput, cidrBits),
    [ipInput, cidrBits]
  );

  const handleCopySummary = useCallback(async () => {
    if (!subnet.valid) return;
    const summary = [
      `CIDR: ${subnet.normalizedCidr}`,
      `Subnet Mask: ${subnet.subnetMask}`,
      `Network: ${subnet.networkAddress}`,
      `Broadcast: ${subnet.broadcastAddress}`,
      `Usable Range: ${subnet.firstUsableHost} - ${subnet.lastUsableHost}`,
      `Usable Hosts: ${subnet.usableHosts.toLocaleString()}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {

    }
  }, [subnet]);

  const handleReset = useCallback(() => {
    setIpInput("192.168.1.10");
    setCidrBits(24);
    setShowAdvanced(false);
    setCopied(false);
  }, []);

  const handleBackClick = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }, [router, backHref]);

  const goToMembership = useCallback(() => {
    setPaidModalOpen(false);
    router.push("/membership");
  }, [router]);

  const closePaidModal = useCallback(() => {
    setPaidModalOpen(false);
  }, []);

  return {
    mounted,
    ipInput,
    setIpInput,
    cidrBits,
    handleCidrChange,
    subnet,
    showAdvanced: isPro ? showAdvanced : false,
    handleToggleAdvanced,
    copied,
    isPro,
    paidModalOpen,
    openUpgradePrompt,
    handleCopySummary,
    handleReset,
    handleBackClick,
    goToMembership,
    closePaidModal,
  };
}