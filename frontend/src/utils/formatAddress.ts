import type { EmailAddress } from '@/types';

export function formatAddress(addr: EmailAddress): string {
  if (addr.name && addr.name !== addr.address) {
    return addr.name;
  }
  return addr.address.split('@')[0] ?? addr.address;
}

export function formatAddressFull(addr: EmailAddress): string {
  if (addr.name && addr.name !== addr.address) {
    return `${addr.name} <${addr.address}>`;
  }
  return addr.address;
}

export function getInitials(addr: EmailAddress): string {
  const name = addr.name ?? addr.address;
  const parts = name.split(/[@.\s]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}
