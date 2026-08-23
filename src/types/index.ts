export type Page = "home" | "projects" | "blogs" | "collection" | "about";

export type Overlay = "none" | "palette" | "help";

export interface Profile {
  name: string;
  handle: string;
  title: string;
  tagline: string;
  description: string[];
  interests: string[];
  currentlyBuilding: string[];
  location: string;
  email: string;
}

export interface Project {
  name: string;
  description: string;
  longDescription: string[];
  technologies: string[];
  github?: string;
  demo?: string;
  year: string;
  /** Optional key features list for the detail view. */
  features?: string[];
}

export interface BlogMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  /** Approximate reading time in minutes. */
  readTime?: number;
}

export interface CollectionItem {
  name: string;
  note: string;
  url?: string;
}

export interface CollectionCategory {
  id: string;
  label: string;
  items: CollectionItem[];
}

export interface SocialLink {
  label: string;
  url: string;
}
