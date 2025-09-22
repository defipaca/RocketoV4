-- Create project_feedback table for project-specific feedback and ratings
CREATE TABLE IF NOT EXISTS project_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES startup_profiles(id) ON DELETE CASCADE,
  user_id text NOT NULL, -- Clerk user ID
  email text, -- User email for follow-up
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback_text text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'hidden', 'deleted')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(project_id, user_id) -- One feedback per user per project
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_project_feedback_project ON project_feedback(project_id);
CREATE INDEX IF NOT EXISTS idx_project_feedback_user ON project_feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_project_feedback_rating ON project_feedback(rating);
CREATE INDEX IF NOT EXISTS idx_project_feedback_status ON project_feedback(status);

-- Create a view for project feedback stats
CREATE OR REPLACE VIEW project_feedback_stats AS
SELECT 
  project_id,
  COUNT(*) as total_reviews,
  AVG(rating) as average_rating,
  COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star_count,
  COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star_count,
  COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star_count,
  COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star_count,
  COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star_count,
  MAX(created_at) as latest_review
FROM project_feedback 
WHERE status = 'active'
GROUP BY project_id;

-- Insert some sample feedback for testing (optional)
-- INSERT INTO project_feedback (project_id, user_id, email, rating, feedback_text) VALUES
-- ('736ff154-2e72-4eb4-8e54-3d8182229b8f', 'user_32gZAchGvYFT19s7BDVJiN5WHgd', 'test@example.com', 5, 'Great project! Love the concept.'),
-- ('736ff154-2e72-4eb4-8e54-3d8182229b8f', 'user_demo123', 'demo@example.com', 4, 'Good project, could use some improvements.');

-- Verify the table was created
SELECT 
  table_name, 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'project_feedback' 
ORDER BY ordinal_position;