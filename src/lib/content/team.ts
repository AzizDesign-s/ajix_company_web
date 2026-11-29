import { team } from '@/content/team';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';

export interface TeamMemberView {
  id: string;
  name: string;
  /** 'en' when the name has no approved Arabic spelling. */
  nameLang?: 'en';
  role: string;
  photo?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
}

/** Published leadership in display order (consent required). */
export function getLeadership(locale: Locale): TeamMemberView[] {
  return [...team]
    .filter((member) => member.consentConfirmed)
    .sort((a, b) => a.order - b.order)
    .map((member) => {
      const localizedName = localize(member.name, locale);
      return {
        id: member._id,
        name: localizedName ?? member.name.en,
        nameLang: localizedName ? undefined : 'en',
        role: localize(member.role, locale) ?? member.role.en,
        photo: member.photo
          ? {
              src: member.photo.assetRef,
              alt: localize(member.photo.alt, locale) ?? member.photo.alt.en,
              width: member.photo.width,
              height: member.photo.height,
            }
          : undefined,
      };
    });
}
