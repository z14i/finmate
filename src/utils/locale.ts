export function getLocale(): string {
  if (typeof window !== 'undefined') {
    const savedLocale = localStorage.getItem('locale');
    if (savedLocale) {
      return savedLocale;
    }
  }
  return 'en';
} 