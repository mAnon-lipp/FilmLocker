'use server';

export async function verifyClubCode(code: string) {
  const expected = process.env.CLUB_ACCESS_CODE;
  if (!expected) return true; // Si aucun code n'est défini, on laisse passer
  return code.trim() === expected.trim();
}