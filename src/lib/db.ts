import { User, Volunteer, Event, Registration, Attendance, Certificate, SiteConfig } from '@/types';
export type { User, Volunteer, Event, Registration, Attendance, Certificate, SiteConfig };

const DEFAULT_SITE_CONFIG: SiteConfig = {
  logoText: "✦",
  logoImageUrl: "/images/logo.png",
  heroBackgroundUrl: "/images/hero.png",
  programDirectors: [
    {
      id: "pd-1",
      name: "Sarah Jenkins",
      role: "NGO Director",
      bio: "Responsible for community outreach, strategy development, and overseeing all local program implementations.",
      imageUrl: "/images/member-1.png"
    },
    {
      id: "pd-2",
      name: "Marcus Vance",
      role: "Lead Program Manager",
      bio: "Coordinates operational deployments, validates volunteer matches, and runs scheduling metrics.",
      imageUrl: "/images/member-2.png"
    },
    {
      id: "pd-3",
      name: "Dr. Evelyn Ross",
      role: "Medical Services Director",
      bio: "Oversees healthcare camp coordination, blood donation campaigns, and regional emergency dispatch alignments.",
      imageUrl: "/images/hero.png"
    }
  ],
  galleryUrls: [
    "/images/gallery-1.png",
    "/images/gallery-2.png",
    "/images/hero.png",
    "/images/gallery-1.png",
    "/images/gallery-2.png",
    "/images/hero.png",
    "/images/gallery-1.png",
    "/images/gallery-2.png",
    "/images/hero.png",
    "/images/gallery-1.png",
    "/images/gallery-2.png",
    "/images/hero.png"
  ],
  socialLinks: {
    instagramUrl: "https://instagram.com",
    facebookUrl: "https://facebook.com",
    youtubeUrl: "https://youtube.com"
  },
  socialFeeds: [
    {
      id: "sf-1",
      title: "Tree Planting Campaign Video Dispatch",
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      type: "video",
      date: "2026-06-10"
    },
    {
      id: "sf-2",
      title: "Weekly operations report: Over 120 meals packaged and delivered to regional shelters.",
      url: "https://instagram.com",
      type: "post",
      date: "2026-06-12"
    }
  ]
};

const DEFAULT_USERS: User[] = [
  { id: 'usr-1', name: 'Sarah Jenkins', email: 'sarah@ngo.org', role: 'admin', phone: '+1 (555) 019-2831', created_at: '2026-01-10T08:00:00Z' },
  { id: 'usr-2', name: 'Marcus Vance', email: 'marcus@dev.com', role: 'volunteer', phone: '+1 (555) 014-9922', created_at: '2026-02-15T09:30:00Z' },
  { id: 'usr-3', name: 'Rahul Sharma', email: 'rahul@mail.com', role: 'volunteer', phone: '+1 (555) 017-8811', created_at: '2026-03-01T11:00:00Z' },
  { id: 'usr-4', name: 'Priya Patel', email: 'priya@code.org', role: 'volunteer', phone: '+1 (555) 012-7733', created_at: '2026-03-12T14:15:00Z' },
  { id: 'usr-5', name: 'Amit Kumar', email: 'amit@design.com', role: 'volunteer', phone: '+1 (555) 013-6644', created_at: '2026-04-02T10:00:00Z' }
];

const DEFAULT_VOLUNTEERS: Volunteer[] = [
  {
    id: 'vol-2',
    user_id: 'usr-2',
    skills: ['Web Design', 'React', 'HTML/CSS', 'Photography'],
    availability: 'Weekends',
    address: '421 Pine St, San Francisco, CA',
    gender: 'Male',
    dob: '1998-05-14',
    emergency_contact: 'Jane Vance (+1 555-014-9920)',
    hours_completed: 42,
    badge: 'Silver'
  },
  {
    id: 'vol-3',
    user_id: 'usr-3',
    skills: ['Photography', 'Social Media', 'Writing', 'Event Planning'],
    availability: 'Weekdays',
    address: '89 Main St, Boston, MA',
    gender: 'Male',
    dob: '1995-11-23',
    emergency_contact: 'Sunita Sharma (+1 555-017-8800)',
    hours_completed: 125,
    badge: 'Star'
  },
  {
    id: 'vol-4',
    user_id: 'usr-4',
    skills: ['Social Media', 'Public Speaking', 'Photography', 'Graphic Design'],
    availability: 'Flexible',
    address: '102 Oak Ave, Austin, TX',
    gender: 'Female',
    dob: '2001-08-09',
    emergency_contact: 'Raj Patel (+1 555-012-7700)',
    hours_completed: 119,
    badge: 'Gold'
  },
  {
    id: 'vol-5',
    user_id: 'usr-5',
    skills: ['First Aid', 'Cooking', 'Teaching', 'Social Media'],
    availability: 'Weekends',
    address: '76 Elm Rd, Seattle, WA',
    gender: 'Male',
    dob: '1992-02-17',
    emergency_contact: 'Kiran Kumar (+1 555-013-6600)',
    hours_completed: 24,
    badge: 'Bronze'
  }
];

const DEFAULT_EVENTS: Event[] = [
  {
    id: 'evt-1',
    title: 'Tree Plantation Drive',
    description: 'Help us plant 500 native saplings to restore local biodiversity and create a green canopy in our city park.',
    location: 'Central Park Green Area',
    date: '2026-06-20T09:00:00Z',
    required_volunteers: 15,
    category: 'Environment',
    required_skills: ['First Aid', 'Event Planning'],
    imageUrl: '/images/gallery-1.png'
  },
  {
    id: 'evt-2',
    title: 'Food Distribution Initiative',
    description: 'Package and distribute balanced hot meals to local homeless shelters and vulnerable families in the community.',
    location: 'Community Kitchen Annex',
    date: '2026-06-22T10:00:00Z',
    required_volunteers: 8,
    category: 'Community Support',
    required_skills: ['Cooking', 'Event Planning'],
    imageUrl: '/images/gallery-2.png'
  },
  {
    id: 'evt-3',
    title: 'Creative Media Bootcamp',
    description: 'A marketing and asset creation workshop. We need visual artists to capture photo assets and design promotional brochures.',
    location: 'NGO Headquarters Hall B',
    date: '2026-06-25T13:00:00Z',
    required_volunteers: 5,
    category: 'Education',
    required_skills: ['Photography', 'Social Media', 'Web Design', 'Graphic Design'],
    imageUrl: '/images/hero.png'
  },
  {
    id: 'evt-4',
    title: 'Blood Donation Camp',
    description: 'Support doctors and nurse coordinators in holding our quarterly life-saving blood donation drive.',
    location: 'City Wellness Center',
    date: '2026-07-05T08:00:00Z',
    required_volunteers: 12,
    category: 'Healthcare',
    required_skills: ['First Aid', 'Public Speaking'],
    imageUrl: '/images/gallery-1.png'
  }
];

const DEFAULT_REGISTRATIONS: Registration[] = [
  { id: 'reg-1', volunteer_id: 'vol-3', event_id: 'evt-1', status: 'approved', created_at: '2026-06-01T10:00:00Z' },
  { id: 'reg-2', volunteer_id: 'vol-4', event_id: 'evt-1', status: 'approved', created_at: '2026-06-01T10:15:00Z' },
  { id: 'reg-3', volunteer_id: 'vol-2', event_id: 'evt-3', status: 'approved', created_at: '2026-06-02T11:00:00Z' },
  { id: 'reg-4', volunteer_id: 'vol-3', event_id: 'evt-3', status: 'pending', created_at: '2026-06-03T09:00:00Z' },
];

const DEFAULT_ATTENDANCES: Attendance[] = [];
const DEFAULT_CERTIFICATES: Certificate[] = [
  { id: 'cert-1', volunteer_id: 'vol-3', event_id: 'evt-2', issued_at: '2026-05-15T18:00:00Z' }
];

export class Database {
  private static getStored<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    const item = localStorage.getItem(`vims_${key}`);
    return item ? JSON.parse(item) : fallback;
  }

  private static setStored<T>(key: string, val: T): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`vims_${key}`, JSON.stringify(val));
  }

  static getUsers(): User[] {
    return this.getStored('users', DEFAULT_USERS);
  }

  static getVolunteers(): Volunteer[] {
    return this.getStored('volunteers', DEFAULT_VOLUNTEERS);
  }

  static getEvents(): Event[] {
    return this.getStored('events', DEFAULT_EVENTS);
  }

  static getRegistrations(): Registration[] {
    return this.getStored('registrations', DEFAULT_REGISTRATIONS);
  }

  static getAttendances(): Attendance[] {
    return this.getStored('attendances', DEFAULT_ATTENDANCES);
  }

  static getCertificates(): Certificate[] {
    return this.getStored('certificates', DEFAULT_CERTIFICATES);
  }

  static getSiteConfig(): SiteConfig {
    return this.getStored('site_config', DEFAULT_SITE_CONFIG);
  }

  // Setters
  static saveUsers(users: User[]) { this.setStored('users', users); }
  static saveVolunteers(vols: Volunteer[]) { this.setStored('volunteers', vols); }
  static saveEvents(evts: Event[]) { this.setStored('events', evts); }
  static saveRegistrations(regs: Registration[]) { this.setStored('registrations', regs); }
  static saveAttendances(atts: Attendance[]) { this.setStored('attendances', atts); }
  static saveCertificates(certs: Certificate[]) { this.setStored('certificates', certs); }
  static saveSiteConfig(config: SiteConfig) { this.setStored('site_config', config); }

  // Helpers
  static getVolunteerByUserId(userId: string): Volunteer | undefined {
    return this.getVolunteers().find(v => v.user_id === userId);
  }

  static getUserByVolunteerId(volId: string): User | undefined {
    const vol = this.getVolunteers().find(v => v.id === volId);
    if (!vol) return undefined;
    return this.getUsers().find(u => u.id === vol.user_id);
  }

  static getEventRecommendations(eventSkills: string[]): { volunteer: Volunteer; user: User; matchScore: number; matchedSkills: string[] }[] {
    if (!eventSkills || eventSkills.length === 0) return [];
    
    const volunteers = this.getVolunteers();
    const users = this.getUsers();

    const matches = volunteers.map(vol => {
      const user = users.find(u => u.id === vol.user_id);
      if (!user) return null;

      const matchedSkills = vol.skills.filter(s => 
        eventSkills.some(es => es.toLowerCase() === s.toLowerCase())
      );

      // Jaccard similarity index
      const union = new Set([...vol.skills.map(s => s.toLowerCase()), ...eventSkills.map(s => s.toLowerCase())]);
      const matchScore = union.size > 0 ? Math.round((matchedSkills.length / union.size) * 100) : 0;

      return {
        volunteer: vol,
        user,
        matchScore,
        matchedSkills
      };
    }).filter((m): m is Exclude<typeof m, null> => m !== null && m.matchScore > 0);

    return matches.sort((a, b) => b.matchScore - a.matchScore);
  }
}
