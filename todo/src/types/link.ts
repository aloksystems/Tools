export interface SavedLink {
  id: string;
  user_id: string;
  url: string;
  urls?: string[];
  title: string;
  description: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface LinkFormData {
  urls: string[];
  title: string;
  description: string;
  tags: string[];
}
