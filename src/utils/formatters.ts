export function formatCurrency(amount: number | undefined | null, prefix = '¥'): string {
  if (amount === undefined || amount === null || isNaN(amount)) return `${prefix}0.00`;
  const formatted = amount.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${prefix}${formatted}`;
}

export function formatDate(dateStr: string, withTime = true): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const datePart = `${y}-${m}-${day}`;
  if (!withTime) return datePart;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${datePart} ${hh}:${mm}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export function maskIdCard(idCard: string): string {
  if (!idCard || idCard.length < 8) return idCard || '';
  return idCard.slice(0, 4) + '********' + idCard.slice(-4);
}

export function maskPhone(phone: string): string {
  if (!phone || phone.length < 11) return phone || '';
  return phone.slice(0, 3) + '****' + phone.slice(-4);
}

export function generateCaseId(prefix = 'ML'): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `${prefix}${y}${m}${rand}`;
}

export function formatId(id: string): string {
  return id.toUpperCase().replace(/[^A-Z0-9]/g, '');
}
