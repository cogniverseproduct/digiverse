import type { HideMap } from '../../shared/integration/layout';

/** What hiding a Cultural content group removes from the normalised view (the stored data is untouched). */
export const CULTURAL_HIDE: HideMap = {
  about: { has: ['about'], clear: ['description'] },
  orgInfo: { clear: ['nativeName', 'tagline', 'registration', 'operatingArea', 'headquarters', 'place', 'country'] },
  history: { has: ['history'], clear: ['history'] },
  mission: { has: ['mission'], clear: ['mission', 'vision', 'values'] },
  leadership: { has: ['leadership'], clear: ['leaders', 'leaderGroups'] },
  leaderProfiles: { map: { leaders: (l) => ({ ...l, bio: undefined, photo: undefined, hasPhoto: false }), leaderGroups: (g) => ({ ...g, items: g.items.map((l: object) => ({ ...l, bio: undefined, photo: undefined, hasPhoto: false })) }) } },
  activities: { has: ['activities'], clear: ['activities'] },
  events: { clear: ['upcoming', 'nextEvent'], map: { events: (e) => (e.past ? e : null) } },
  pastEvents: { clear: ['past'], map: { events: (e) => (e.past ? null : e) } },
  schedule: { has: ['schedule'], clear: ['days'] },
  theme: { has: ['theme'], clear: ['theme'] },
  pastThemes: { clear: ['theme.past'] },
  visitor: { has: ['visitor'], clear: ['guide'] },
  donation: { has: ['donation'], clear: ['donation'] },
  membership: { has: ['membership'], clear: ['membership'] },
  news: { has: ['news'], clear: ['news'] },
  newsStories: { map: { news: (n) => ({ ...n, content: n.summary, tags: [], image: undefined }) } },
  sponsors: { has: ['sponsors'], clear: ['sponsors'] },
  sponsorProfiles: { map: { sponsors: (s) => ({ ...s, description: undefined }) } },
  gallery: { has: ['gallery'], clear: ['photos'] },
  videos: { has: ['videos'], clear: ['videos'] },
  nativeNames: {
    map: {
      leaders: (l) => ({ ...l, nativeName: undefined }), activities: (a) => ({ ...a, nativeTitle: undefined }), news: (n) => ({ ...n, nativeTitle: undefined }),
      events: (e) => ({ ...e, nativeTitle: undefined }), upcoming: (e) => ({ ...e, nativeTitle: undefined }), past: (e) => ({ ...e, nativeTitle: undefined }),
    },
  },
  contactDetails: { clear: ['contactPerson', 'whatsapp'] },
};
