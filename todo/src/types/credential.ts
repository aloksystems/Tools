// Stored row: password is kept as ciphertext (encrypted client-side via Web Crypto).
export interface Credential {
  id: string;
  user_id: string;
  service: string;
  username: string;
  encrypted_password: string;
  iv: string;
  url: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

// Plaintext input (password is encrypted before hitting the database).
export interface CredentialFormData {
  service: string;
  username: string;
  password: string;
  url: string;
  notes: string;
}

export type CredentialInsert = Omit<
  Credential,
  "id" | "user_id" | "created_at" | "updated_at"
>;
