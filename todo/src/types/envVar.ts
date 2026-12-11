export interface EnvVar {
  id: string;
  user_id: string;
  project_name: string;
  key: string;
  value: string;
  is_secret: boolean;
  created_at: string;
  updated_at: string;
}

export interface EnvVarFormData {
  project_name: string;
  key: string;
  value: string;
  is_secret: boolean;
}
