export interface ApiConfig {
  id: string;
  user_id: string;
  provider_name: string;
  path: string;
  model_id: string;
  api_key: string;
  base_url: string;
  created_at: string;
  updated_at: string;
}

export interface ApiConfigFormData {
  provider_name: string;
  path: string;
  model_id: string;
  api_key: string;
  base_url: string;
}
