import { z } from "zod";

const ipv4Pattern =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

export const cidrSchema = z
  .string()
  .trim()
  .regex(
    /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}\/([0-9]|[12]\d|3[0-2])$/,
    "유효한 IPv4 CIDR 형식이 아닙니다."
  );

export function ipv4ToNumber(address: string) {
  if (!ipv4Pattern.test(address)) {
    throw new Error("유효한 IPv4 주소가 아닙니다.");
  }

  return address
    .split(".")
    .map(Number)
    .reduce((acc, part) => (acc << 8) + part, 0) >>> 0;
}

export function numberToIpv4(value: number) {
  return [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255
  ].join(".");
}

export function prefixToSubnetMask(prefix: number) {
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  return numberToIpv4(mask);
}

export function parseCidr(cidr: string) {
  const validated = cidrSchema.parse(cidr);
  const [network, prefixValue] = validated.split("/");
  const prefix = Number(prefixValue);
  const networkNumber = ipv4ToNumber(network);
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const networkAddressNumber = networkNumber & mask;
  const broadcastNumber = networkAddressNumber | (~mask >>> 0);
  const hostCount = broadcastNumber - networkAddressNumber + 1;

  return {
    cidr: validated,
    prefix,
    subnetMask: prefixToSubnetMask(prefix),
    networkAddress: numberToIpv4(networkAddressNumber),
    broadcastAddress: numberToIpv4(broadcastNumber),
    networkAddressNumber,
    broadcastNumber,
    hostCount
  };
}

export function deriveRangeMetadata(cidr: string) {
  const parsed = parseCidr(cidr);
  const gatewayNumber =
    parsed.hostCount > 2
      ? parsed.networkAddressNumber + 1
      : parsed.networkAddressNumber;

  return {
    subnetMask: parsed.subnetMask,
    networkAddress: parsed.networkAddress,
    broadcastAddress: parsed.broadcastAddress,
    gateway: numberToIpv4(gatewayNumber)
  };
}

export function expandCidrToIpRecords({
  cidr,
  includeReservedAddresses
}: {
  cidr: string;
  includeReservedAddresses?: boolean;
}) {
  const parsed = parseCidr(cidr);

  let start = parsed.networkAddressNumber;
  let end = parsed.broadcastNumber;

  if (!includeReservedAddresses && parsed.hostCount > 2) {
    start += 1;
    end -= 1;
  }

  if (start > end) {
    return [];
  }

  const result: Array<{ address: string; numericAddress: number }> = [];
  for (let current = start; current <= end; current += 1) {
    result.push({
      address: numberToIpv4(current),
      numericAddress: current
    });
  }

  return result;
}

export function calculateUsage(total: number, used: number) {
  if (total === 0) {
    return 0;
  }

  return Math.round((used / total) * 100);
}
