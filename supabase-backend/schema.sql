-- ==============================================================================
-- CANOPY GAMIFIED EDUCATION - SUPABASE SCHEMA
-- SAFE / RERUNNABLE VERSION
-- ==============================================================================

-- ==============================================================================
-- 1. EXTENSIONS
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ==============================================================================
-- 2. ENUMS
-- ==============================================================================

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('student', 'teacher');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE quest_difficulty AS ENUM ('easy', 'medium', 'hard');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE quest_type AS ENUM ('solo', 'squad');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE submission_status AS ENUM (
        'pending',
        'accepted',
        'approved',
        'rejected'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE badge_category AS ENUM (
        'action',
        'streak',
        'event'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;


-- ==============================================================================
-- 3. TABLES
-- ==============================================================================

-- SQUADS
CREATE TABLE IF NOT EXISTS squads (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    name text NOT NULL,
    emblem text,
    join_code text UNIQUE NOT NULL,
    created_by uuid REFERENCES auth.users(id) NOT NULL,
    school_name text,
    total_xp integer DEFAULT 0,
    created_at timestamp with time zone
        DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
    id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    display_name text NOT NULL,
    role user_role DEFAULT 'student'::user_role NOT NULL,
    avatar_id text,
    squad_id uuid REFERENCES squads(id),
    school_name text,
    grade text,
    total_xp integer DEFAULT 0,
    current_streak integer DEFAULT 0,
    longest_streak integer DEFAULT 0,
    last_active_date date,
    interests text[] DEFAULT '{}',
    featured_badge_ids uuid[] DEFAULT '{}',
    created_at timestamp with time zone
        DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- QUESTS
CREATE TABLE IF NOT EXISTS quests (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    title text NOT NULL,
    brief text NOT NULL,
    category text NOT NULL,
    difficulty quest_difficulty NOT NULL,
    quest_type quest_type NOT NULL,
    xp_reward integer NOT NULL,
    steps jsonb DEFAULT '[]'::jsonb,
    cover_icon text,
    deadline timestamp with time zone,
    created_by uuid REFERENCES profiles(id) NOT NULL,
    school_name text,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone
        DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- QUEST SUBMISSIONS
CREATE TABLE IF NOT EXISTS quest_submissions (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    quest_id uuid REFERENCES quests(id) ON DELETE CASCADE NOT NULL,
    student_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    squad_id uuid REFERENCES squads(id),
    status submission_status
        DEFAULT 'pending'::submission_status NOT NULL,
    proof_photo_url text,
    proof_note text,
    xp_awarded integer,
    reviewed_by uuid REFERENCES profiles(id),
    reviewer_note text,
    accepted_at timestamp with time zone,
    submitted_at timestamp with time zone,
    reviewed_at timestamp with time zone,
    UNIQUE(quest_id, student_id)
);


-- BADGES
CREATE TABLE IF NOT EXISTS badges (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    name text NOT NULL,
    description text NOT NULL,
    unlock_story text,
    category badge_category NOT NULL,
    icon text NOT NULL,
    xp_threshold integer,
    created_at timestamp with time zone
        DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- USER BADGES
CREATE TABLE IF NOT EXISTS user_badges (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    badge_id uuid REFERENCES badges(id) ON DELETE CASCADE NOT NULL,
    unlocked_at timestamp with time zone
        DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(student_id, badge_id)
);


-- XP TRANSACTIONS
CREATE TABLE IF NOT EXISTS xp_transactions (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    amount integer NOT NULL,
    reason text NOT NULL,
    related_quest_id uuid REFERENCES quests(id),
    related_badge_id uuid REFERENCES badges(id),
    category text,
    created_at timestamp with time zone
        DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    type text NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone
        DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- SQUAD MESSAGES
CREATE TABLE IF NOT EXISTS squad_messages (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    squad_id uuid REFERENCES squads(id) ON DELETE CASCADE NOT NULL,
    student_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    message text NOT NULL,
    emoji text,
    created_at timestamp with time zone
        DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ==============================================================================
-- 4. INDEXES
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_xp
    ON profiles(total_xp DESC);

CREATE INDEX IF NOT EXISTS idx_squads_xp
    ON squads(total_xp DESC);

CREATE INDEX IF NOT EXISTS idx_submissions_status
    ON quest_submissions(status);

CREATE INDEX IF NOT EXISTS idx_notifications_unread
    ON notifications(user_id)
    WHERE is_read = false;

CREATE INDEX IF NOT EXISTS idx_squad_messages_squad
    ON squad_messages(squad_id, created_at DESC);


-- ==============================================================================
-- 5. HELPER FUNCTION
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS boolean
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'teacher'
    );
$$
LANGUAGE sql
SECURITY DEFINER;


-- ==============================================================================
-- 6. ENABLE RLS
-- ==============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE squads ENABLE ROW LEVEL SECURITY;
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE quest_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE squad_messages ENABLE ROW LEVEL SECURITY;


-- ==============================================================================
-- 7. POLICIES
-- ==============================================================================

-- PROFILES
DROP POLICY IF EXISTS "Profiles are viewable by everyone"
    ON profiles;

CREATE POLICY "Profiles are viewable by everyone"
    ON profiles
    FOR SELECT
    USING (true);


DROP POLICY IF EXISTS "Users can update own profile"
    ON profiles;

CREATE POLICY "Users can update own profile"
    ON profiles
    FOR UPDATE
    USING (auth.uid() = id);


-- SQUADS
DROP POLICY IF EXISTS "Squads are viewable by everyone"
    ON squads;

CREATE POLICY "Squads are viewable by everyone"
    ON squads
    FOR SELECT
    USING (true);


DROP POLICY IF EXISTS "Authenticated users can create squads"
    ON squads;

CREATE POLICY "Authenticated users can create squads"
    ON squads
    FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');


DROP POLICY IF EXISTS "Users can update their own squad"
    ON squads;

CREATE POLICY "Users can update their own squad"
    ON squads
    FOR UPDATE
    USING (auth.uid() = created_by);


-- QUESTS
DROP POLICY IF EXISTS "Quests are viewable by everyone"
    ON quests;

CREATE POLICY "Quests are viewable by everyone"
    ON quests
    FOR SELECT
    USING (true);


DROP POLICY IF EXISTS "Teachers can insert quests"
    ON quests;

CREATE POLICY "Teachers can insert quests"
    ON quests
    FOR INSERT
    WITH CHECK (is_teacher());


DROP POLICY IF EXISTS "Teachers can update own quests"
    ON quests;

CREATE POLICY "Teachers can update own quests"
    ON quests
    FOR UPDATE
    USING (is_teacher() AND auth.uid() = created_by);


-- QUEST SUBMISSIONS
DROP POLICY IF EXISTS
    "Users can view own submissions or teachers can view all"
    ON quest_submissions;

CREATE POLICY
    "Users can view own submissions or teachers can view all"
    ON quest_submissions
    FOR SELECT
    USING (
        auth.uid() = student_id
        OR is_teacher()
    );


DROP POLICY IF EXISTS
    "Students can insert own submissions"
    ON quest_submissions;

CREATE POLICY
    "Students can insert own submissions"
    ON quest_submissions
    FOR INSERT
    WITH CHECK (auth.uid() = student_id);


DROP POLICY IF EXISTS
    "Students and Teachers can update submissions"
    ON quest_submissions;

CREATE POLICY
    "Students and Teachers can update submissions"
    ON quest_submissions
    FOR UPDATE
    USING (
        auth.uid() = student_id
        OR is_teacher()
    );


-- BADGES
DROP POLICY IF EXISTS
    "Badges viewable by everyone"
    ON badges;

CREATE POLICY
    "Badges viewable by everyone"
    ON badges
    FOR SELECT
    USING (true);


-- USER BADGES
DROP POLICY IF EXISTS
    "User badges viewable by everyone"
    ON user_badges;

CREATE POLICY
    "User badges viewable by everyone"
    ON user_badges
    FOR SELECT
    USING (true);


-- XP TRANSACTIONS
DROP POLICY IF EXISTS
    "XP history viewable by owner or teacher"
    ON xp_transactions;

CREATE POLICY
    "XP history viewable by owner or teacher"
    ON xp_transactions
    FOR SELECT
    USING (
        auth.uid() = student_id
        OR is_teacher()
    );


-- NOTIFICATIONS
DROP POLICY IF EXISTS
    "Notifications viewable by owner"
    ON notifications;

CREATE POLICY
    "Notifications viewable by owner"
    ON notifications
    FOR SELECT
    USING (auth.uid() = user_id);


DROP POLICY IF EXISTS
    "Notifications updateable by owner"
    ON notifications;

CREATE POLICY
    "Notifications updateable by owner"
    ON notifications
    FOR UPDATE
    USING (auth.uid() = user_id);


DROP POLICY IF EXISTS
    "System can insert notifications"
    ON notifications;

CREATE POLICY
    "System can insert notifications"
    ON notifications
    FOR INSERT
    WITH CHECK (true);


-- SQUAD MESSAGES
DROP POLICY IF EXISTS
    "Squad members can read messages"
    ON squad_messages;

CREATE POLICY
    "Squad members can read messages"
    ON squad_messages
    FOR SELECT
    USING (
        squad_id IN (
            SELECT squad_id
            FROM profiles
            WHERE id = auth.uid()
        )
    );


DROP POLICY IF EXISTS
    "Squad members can insert messages"
    ON squad_messages;

CREATE POLICY
    "Squad members can insert messages"
    ON squad_messages
    FOR INSERT
    WITH CHECK (
        squad_id IN (
            SELECT squad_id
            FROM profiles
            WHERE id = auth.uid()
        )
        AND auth.uid() = student_id
    );


-- ==============================================================================
-- 8. TRIGGERS
-- ==============================================================================

-- AUTO CREATE PROFILE ON SIGNUP

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
AS $$
DECLARE
    role_val public.user_role;
    display_name_val text;
BEGIN

    role_val :=
        COALESCE(
            (NEW.raw_user_meta_data->>'role')::public.user_role,
            'student'::public.user_role
        );

    display_name_val :=
        COALESCE(
            NEW.raw_user_meta_data->>'display_name',
            split_part(NEW.email, '@', 1)
        );

    INSERT INTO public.profiles (
        id,
        display_name,
        role
    )
    VALUES (
        NEW.id,
        display_name_val,
        role_val
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;

END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;


DROP TRIGGER IF EXISTS on_auth_user_created
    ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE PROCEDURE public.handle_new_user();


-- AUTO UPDATE XP

CREATE OR REPLACE FUNCTION public.handle_xp_transaction()
RETURNS trigger
AS $$
DECLARE
    user_squad_id uuid;
BEGIN

    UPDATE public.profiles
    SET total_xp = total_xp + NEW.amount
    WHERE id = NEW.student_id
    RETURNING squad_id INTO user_squad_id;

    IF user_squad_id IS NOT NULL THEN

        UPDATE public.squads
        SET total_xp = total_xp + NEW.amount
        WHERE id = user_squad_id;

    END IF;

    RETURN NEW;

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


DROP TRIGGER IF EXISTS on_xp_transaction_inserted
    ON public.xp_transactions;

CREATE TRIGGER on_xp_transaction_inserted
    AFTER INSERT ON public.xp_transactions
    FOR EACH ROW
    EXECUTE PROCEDURE public.handle_xp_transaction();


-- ==============================================================================
-- 9. STORAGE
-- ==============================================================================

INSERT INTO storage.buckets (
    id,
    name,
    public
)
VALUES (
    'quest-proofs',
    'quest-proofs',
    true
)
ON CONFLICT (id)
DO UPDATE SET public = true;


DROP POLICY IF EXISTS
    "Quest proofs are publicly accessible"
    ON storage.objects;

CREATE POLICY
    "Quest proofs are publicly accessible"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'quest-proofs');


DROP POLICY IF EXISTS
    "Authenticated users can upload quest proofs"
    ON storage.objects;

CREATE POLICY
    "Authenticated users can upload quest proofs"
    ON storage.objects
    FOR INSERT
    WITH CHECK (
        bucket_id = 'quest-proofs'
        AND auth.role() = 'authenticated'
    );


-- ==============================================================================
-- 10. SEED DATA
-- ==============================================================================

INSERT INTO badges (
    name,
    description,
    unlock_story,
    category,
    icon,
    xp_threshold
)
SELECT *
FROM (
    VALUES
    (
        'First Sprout',
        'Completed your very first quest.',
        'A tiny seed was planted!',
        'action'::badge_category,
        '🌱',
        NULL::integer
    ),
    (
        'Recycling Rookie',
        'Completed 3 Recycling quests.',
        'You are keeping the earth clean!',
        'action'::badge_category,
        '♻️',
        NULL::integer
    ),
    (
        'Water Guardian',
        'Completed 3 Water conservation quests.',
        'Every drop counts.',
        'action'::badge_category,
        '💧',
        NULL::integer
    ),
    (
        '7-Day Streak',
        'Logged in and completed actions for 7 days straight.',
        'You are building a habit!',
        'streak'::badge_category,
        '🔥',
        NULL::integer
    ),
    (
        '30-Day Streak',
        'Logged in and completed actions for 30 days straight.',
        'Unstoppable eco-warrior!',
        'streak'::badge_category,
        '☄️',
        NULL::integer
    ),
    (
        'Squad Champion',
        'Earned 1000 XP for your squad.',
        'A true team player!',
        'action'::badge_category,
        '🏆',
        1000
    ),
    (
        'Earth Day Hero',
        'Participated in a special Earth Day event.',
        'Celebrating our planet!',
        'event'::badge_category,
        '🌍',
        NULL::integer
    )
) AS seed(
    name,
    description,
    unlock_story,
    category,
    icon,
    xp_threshold
)
WHERE NOT EXISTS (
    SELECT 1
    FROM badges b
    WHERE b.name = seed.name
);


-- ==============================================================================
-- DONE
-- ==============================================================================

SELECT 'Canopy Supabase schema setup completed successfully.' AS message;