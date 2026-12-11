export interface Prompt {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface PromptFormData {
  title: string;
  content: string;
  category: string;
  is_favorite: boolean;
}
