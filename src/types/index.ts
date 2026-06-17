export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'volunteer';
  phone?: string;
  created_at: string;
}

export interface Volunteer {
  id: string;
  user_id: string;
  skills: string[];
  availability: string;
  address: string;
  gender: string;
  dob: string;
  emergency_contact: string;
  hours_completed: number;
  badge: 'Bronze' | 'Silver' | 'Gold' | 'Star';
}

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  date: string;
  required_volunteers: number;
  category: string;
  required_skills: string[];
  imageUrl?: string;
}

export interface Registration {
  id: string;
  volunteer_id: string;
  event_id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface Attendance {
  id: string;
  registration_id: string;
  present: boolean;
  hours: number;
  marked_at: string;
}

export interface Certificate {
  id: string;
  volunteer_id: string;
  event_id: string;
  issued_at: string;
}

export interface SiteConfig {
  logoText: string;
  logoImageUrl: string;
  heroBackgroundUrl: string;
  programDirectors: {
    id: string;
    name: string;
    role: string;
    bio: string;
    imageUrl: string;
  }[];
  galleryUrls: string[];
  socialLinks: {
    instagramUrl: string;
    facebookUrl: string;
    youtubeUrl: string;
  };
  socialFeeds: {
    id: string;
    title: string;
    url: string;
    type: 'video' | 'post' | 'instagram' | 'facebook';
    date: string;
  }[];
}
