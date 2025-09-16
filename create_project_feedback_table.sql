-- Create project_feedback table for storing user feedback on projects
CREATE TABLE IF NOT EXISTS project_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES startup_profiles(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    feedback_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure one feedback per user per project
    UNIQUE(project_id, user_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_project_feedback_project_id ON project_feedback(project_id);
CREATE INDEX IF NOT EXISTS idx_project_feedback_user_id ON project_feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_project_feedback_created_at ON project_feedback(created_at);

-- Enable RLS (Row Level Security)
ALTER TABLE project_feedback ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
-- Users can read all feedback for projects
CREATE POLICY "Users can read project feedback" ON project_feedback
    FOR SELECT USING (true);

-- Users can insert their own feedback
CREATE POLICY "Users can create their own feedback" ON project_feedback
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Users can update their own feedback
CREATE POLICY "Users can update their own feedback" ON project_feedback
    FOR UPDATE USING (auth.uid()::text = user_id);

-- Users can delete their own feedback
CREATE POLICY "Users can delete their own feedback" ON project_feedback
    FOR DELETE USING (auth.uid()::text = user_id);

-- Grant permissions
GRANT ALL ON project_feedback TO authenticated;
GRANT ALL ON project_feedback TO anon;
