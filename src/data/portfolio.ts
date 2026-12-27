import profile from './profile.json';
import about from './about.json';
import projectContent from './projects.json';
import contact from './contacts.json';

export type ProjectImage = { file: string; alt: string };

export type Project = {
  name: string;
  featured: boolean;
  order: number;
  description: string;
  highlights: string[];
  stack: string[];
  images: ProjectImage[];
  liveUrl?: string;
  repoUrl?: string;
};

type Profile = {
  name: string;
  title?: string;
  introduction?: string;
  photo?: string;
  seo: { title: string; description: string };
  navigation: { home: string; about: string; projects: string; contact: string };
  home: { greeting: string; namePrefix?: string; projectsAction: string; aboutAction: string; contactAction: string; navigationLabel: string };
  accessibility: { mainNavigation: string; sections: string; portrait: string };
};
type ContactMethod = { name: string; href: string; icon?: string; color: string; external: boolean };
type About = Omit<typeof about, 'education' | 'experience'> & {
  education: Array<{ qualification: string; institution?: string; year?: string }>;
  experience: { title: string; entries: Array<{ group: string; role: string; organization?: string; location?: string; period?: string; description?: string }> };
};

const profileData: Profile = profile;
const aboutData: About = about;
const methods: ContactMethod[] = contact.methods;
const projects: Project[] = [...projectContent.items].sort((a, b) => a.order - b.order);

export const portfolioData = {
  profile: profileData,
  about: aboutData,
  projectContent,
  projects,
  featuredProjects: projects.filter((project) => project.featured),
  contact: { ...contact, methods: methods.filter((method) => method.href.trim()) },
};

export function imagePath(filename: string): string {
  return `/images/${encodeURIComponent(filename)}`;
}

export function projectImagePath(filename: string): string {
  return `/project-images/${encodeURIComponent(filename)}`;
}

export function logoPath(filename: string): string {
  return `/logos/${encodeURIComponent(filename)}`;
}

export function withName(template: string, name: string): string {
  return template.replaceAll('{name}', name);
}
