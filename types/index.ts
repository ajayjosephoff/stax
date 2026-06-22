export type Profile = {
  id: string;
  username: string;
  name: string | null;
  email: string | null;
  dob: string | null;
  avatar_url: string | null;
  bio: string | null;
  followers_count: number;
  following_count: number;
  created_at: string;
  is_active: boolean;
  is_public: boolean;
  deleted_at: string | null;
  updated_at: string | null;
  post_count: string | null;
};

