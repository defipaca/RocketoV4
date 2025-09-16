import {
  VITE_SUPABASE_ANON_KEY,
  VITE_SUPABASE_URL,
} from "../../../apps/web/src/env";

export interface Environment {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  SITE_NAME: string;
  REVIEW_MAX_UPLOAD_MB: number;
  SUBMISSION_RATE_LIMIT_PER_MINUTE: number;
}

export const env: Environment = {
  SUPABASE_URL: VITE_SUPABASE_URL,
  SUPABASE_ANON_KEY: VITE_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY:
    typeof process !== "undefined"
      ? process.env.SUPABASE_SERVICE_ROLE_KEY
      : undefined,
  SITE_NAME: "Rocketo",
  REVIEW_MAX_UPLOAD_MB: 5,
  SUBMISSION_RATE_LIMIT_PER_MINUTE: 6,
};
