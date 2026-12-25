export function getExpertSlug(name: string | null | undefined, id: string | number): string {
  const cleanId = String(id ?? '').replace(/^(?:db_|expert_)/i, '').trim();
  const slugName = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (!cleanId) return slugName || 'expert';
  return slugName ? `${slugName}-${cleanId}` : cleanId;
}

export function extractExpertIdFromParam(param: string): { numId: number; cleanId: string } {
  const raw = String(param || '').trim();
  const stripped = raw.replace(/^(?:db_|expert_)/i, '').trim();
  if (/^\d+$/.test(stripped)) {
    return { numId: parseInt(stripped, 10), cleanId: stripped };
  }
  const trailingMatch = stripped.match(/-(\d+)$/);
  if (trailingMatch) {
    return { numId: parseInt(trailingMatch[1], 10), cleanId: trailingMatch[1] };
  }
  return { numId: NaN, cleanId: stripped };
}

export function isValidExpertPhoto(url: string | null | undefined): boolean {
  const s = String(url || '').trim();
  if (!s) return false;
  const lower = s.toLowerCase();
  if (lower.includes('unsplash.com') || lower.includes('googleusercontent.com')) return false;
  return true;
}
