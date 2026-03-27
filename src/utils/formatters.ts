import { format, formatDistanceToNow, parseISO, isValid } from "date-fns";

export const formatCurrency = (
  amount: number,
  symbol: string = "₹",
): string => {
  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(2)}L`;
  }
  return `${symbol}${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatCurrencyCompact = (
  amount: number,
  symbol: string = "₹",
): string => {
  if (amount >= 10000000) return `${symbol}${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `${symbol}${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `${symbol}${(amount / 1000).toFixed(1)}K`;
  return `${symbol}${amount.toFixed(0)}`;
};

export const formatDate = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return dateString;
    return format(date, "dd MMM yyyy");
  } catch {
    return dateString;
  }
};

export const formatDateTime = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return dateString;
    return format(date, "dd MMM yyyy, hh:mm a");
  } catch {
    return dateString;
  }
};

export const formatRelativeTime = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return dateString;
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return dateString;
  }
};

export const formatInvoiceNumber = (prefix: string, number: number): string => {
  return `${prefix}${String(number).padStart(4, "0")}`;
};

export const getInitials = (name: string): string => {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
};

export const getAvatarColor = (name: string): string[] => {
  const colors = [
    ["#6366F1", "#4F46E5"],
    ["#06B6D4", "#0891B2"],
    ["#10B981", "#059669"],
    ["#F59E0B", "#D97706"],
    ["#EF4444", "#DC2626"],
    ["#8B5CF6", "#7C3AED"],
    ["#EC4899", "#DB2777"],
    ["#F97316", "#EA580C"],
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};
