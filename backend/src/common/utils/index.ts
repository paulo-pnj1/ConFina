// ── Pagination ────────────────────────────────────────────────────────────────
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function buildPagination(params: PaginationParams): { skip: number; take: number; page: number; limit: number } {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
  const skip = (page - 1) * limit;
  return { skip, take: limit, page, limit };
}

export function buildMeta(total: number, page: number, limit: number): PaginationMeta {
  return { total, page, limit, totalPages: Math.ceil(total / limit) };
}

// ── Date utils ────────────────────────────────────────────────────────────────
export function daysOverdue(dueDate: Date): number {
  const now = new Date();
  if (dueDate >= now) return 0;
  return Math.floor((now.getTime() - dueDate.getTime()) / 86_400_000);
}

export function daysUntilDue(dueDate: Date): number {
  const now = new Date();
  if (dueDate <= now) return 0;
  return Math.ceil((dueDate.getTime() - now.getTime()) / 86_400_000);
}

export function isOverdue(dueDate: Date): boolean {
  return new Date(dueDate) < new Date();
}

// ── String utils ──────────────────────────────────────────────────────────────
export function maskPhone(phone: string): string {
  if (phone.length < 5) return phone;
  return phone.slice(0, 3) + '****' + phone.slice(-2);
}

export function generateStoreCode(storeName: string): string {
  return storeName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4)
    .padEnd(4, 'X');
}

// ── Currency ──────────────────────────────────────────────────────────────────
export function formatKz(amount: number): string {
  return new Intl.NumberFormat('pt-AO').format(amount) + ' Kz';
}
