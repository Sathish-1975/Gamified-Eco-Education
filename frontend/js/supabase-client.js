/**
 * Canopy Supabase Integration Client
 * Provides grouped helpers matching the required prompt structure.
 * 
 * NOTE: Ensure you include the Supabase JS SDK CDN script in your HTML before this file:
 * <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
 */

const SUPABASE_URL = 'https://qeemuwimcpkzjwcvmfhl.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_03q5_5LVg91slWXzvlFtwA_R6w4Ohz_';

// Initialize Client
const canopySupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==========================================
// 1. CanopyAuth
// ==========================================
const CanopyAuth = {
  async signUp({ email, password, displayName, role, joinCode }) {
    // 1. Sign up user (metadata triggers profile creation)
    const { data: authData, error: authError } = await canopySupabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName, role }
      }
    });

    if (authError) throw authError;

    // 2. If student provided a join code, join squad
    if (role === 'student' && joinCode && authData.user) {
      await CanopySquads.joinByCode(authData.user.id, joinCode);
    }

    return authData;
  },

  async login(email, password) {
    const { data, error } = await canopySupabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async logout() {
    const { error } = await canopySupabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser() {
    const { data: { user } } = await canopySupabase.auth.getUser();
    return user;
  },

  async getCurrentProfile() {
    const user = await this.getCurrentUser();
    if (!user) return null;

    const { data, error } = await canopySupabase
      .from('profiles')
      .select('*, squads(*)')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return data;
  },

  onAuthChange(callback) {
    return canopySupabase.auth.onAuthStateChange(callback);
  }
};

// ==========================================
// 2. CanopyProfile
// ==========================================
const CanopyProfile = {
  async update(updates) {
    const user = await CanopyAuth.getCurrentUser();
    const { data, error } = await canopySupabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getSubjectBreakdown() {
    const user = await CanopyAuth.getCurrentUser();
    const { data, error } = await canopySupabase
      .from('xp_transactions')
      .select('category, amount')
      .eq('student_id', user.id);

    if (error) throw error;

    const breakdown = {};
    data.forEach(tx => {
      const cat = tx.category || 'other';
      breakdown[cat] = (breakdown[cat] || 0) + tx.amount;
    });
    return breakdown;
  }
};

// ==========================================
// 3. CanopyQuests
// ==========================================
const CanopyQuests = {
  async getAll(filters = {}) {
    let query = canopySupabase.from('quests').select('*').eq('is_active', true).order('created_at', { ascending: false });
    
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.difficulty) query = query.eq('difficulty', filters.difficulty);
    if (filters.questType) query = query.eq('quest_type', filters.questType);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getById(id) {
    const { data, error } = await canopySupabase.from('quests').select('*, profiles(display_name)').eq('id', id).single();
    if (error) throw error;
    return data;
  },

  async create(questData) {
    const user = await CanopyAuth.getCurrentUser();
    const { data, error } = await canopySupabase
      .from('quests')
      .insert({ ...questData, created_by: user.id })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async accept(questId) {
    const profile = await CanopyAuth.getCurrentProfile();
    const { data, error } = await canopySupabase
      .from('quest_submissions')
      .insert({
        quest_id: questId,
        student_id: profile.id,
        squad_id: profile.squad_id,
        status: 'accepted',
        accepted_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getActiveForStudent() {
    const user = await CanopyAuth.getCurrentUser();
    const { data, error } = await canopySupabase
      .from('quest_submissions')
      .select('*, quests(*)')
      .eq('student_id', user.id)
      .in('status', ['accepted', 'pending']);
    if (error) throw error;
    return data;
  },

  async submitProof(questId, file, note) {
    const user = await CanopyAuth.getCurrentUser();
    let proofUrl = null;

    if (file) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${questId}-${Math.random()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await canopySupabase.storage
        .from('quest-proofs')
        .upload(fileName, file);

      if (uploadError) throw uploadError;
      
      const { data: publicData } = canopySupabase.storage.from('quest-proofs').getPublicUrl(fileName);
      proofUrl = publicData.publicUrl;
    }

    const { data, error } = await canopySupabase
      .from('quest_submissions')
      .update({
        status: 'pending',
        proof_photo_url: proofUrl,
        proof_note: note,
        submitted_at: new Date().toISOString()
      })
      .eq('quest_id', questId)
      .eq('student_id', user.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getPendingApprovals() {
    // Teacher only
    const { data, error } = await canopySupabase
      .from('quest_submissions')
      .select('*, quests(*), profiles(*)')
      .eq('status', 'pending');
    if (error) throw error;
    return data;
  },

  async review(submissionId, isApproved, reviewerNote, xpAwarded = null) {
    const user = await CanopyAuth.getCurrentUser();
    
    const { data, error } = await canopySupabase
      .from('quest_submissions')
      .update({
        status: isApproved ? 'approved' : 'rejected',
        reviewer_note: reviewerNote,
        xp_awarded: xpAwarded,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', submissionId)
      .select('*, quests(category)')
      .single();

    if (error) throw error;

    // Side effect: Award XP if approved
    if (isApproved && xpAwarded) {
      await CanopyXP.award(data.student_id, xpAwarded, `Completed Quest`, data.quest_id, null, data.quests.category);
    }

    return data;
  }
};

// ==========================================
// 4. CanopyXP
// ==========================================
const CanopyXP = {
  async award(studentId, amount, reason, relatedQuestId = null, relatedBadgeId = null, category = null) {
    // Note: The database trigger will automatically increment profiles.total_xp and squads.total_xp
    const { data, error } = await canopySupabase
      .from('xp_transactions')
      .insert({
        student_id: studentId,
        amount,
        reason,
        related_quest_id: relatedQuestId,
        related_badge_id: relatedBadgeId,
        category
      });
    if (error) throw error;
    return data;
  },

  async getHistory(limit = 20) {
    const user = await CanopyAuth.getCurrentUser();
    const { data, error } = await canopySupabase
      .from('xp_transactions')
      .select('*')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }
};

// ==========================================
// 5. CanopySquads
// ==========================================
const CanopySquads = {
  async create(name, emblem, schoolName) {
    const user = await CanopyAuth.getCurrentUser();
    const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const { data: squad, error } = await canopySupabase
      .from('squads')
      .insert({ name, emblem, school_name: schoolName, join_code: joinCode, created_by: user.id })
      .select()
      .single();

    if (error) throw error;

    // Auto join the creator
    await canopySupabase.from('profiles').update({ squad_id: squad.id }).eq('id', user.id);
    return squad;
  },

  async joinByCode(studentId, joinCode) {
    const { data: squad, error: squadError } = await canopySupabase
      .from('squads')
      .select('id')
      .eq('join_code', joinCode.toUpperCase())
      .single();

    if (squadError || !squad) throw new Error('Invalid join code');

    const { error } = await canopySupabase.from('profiles').update({ squad_id: squad.id }).eq('id', studentId);
    if (error) throw error;
    return squad;
  },

  async leave() {
    const user = await CanopyAuth.getCurrentUser();
    const { error } = await canopySupabase.from('profiles').update({ squad_id: null }).eq('id', user.id);
    if (error) throw error;
  },

  async getRoster(squadId) {
    const { data, error } = await canopySupabase
      .from('profiles')
      .select('id, display_name, avatar_id, total_xp, current_streak')
      .eq('squad_id', squadId)
      .order('total_xp', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getMessages(squadId, limit = 50) {
    const { data, error } = await canopySupabase
      .from('squad_messages')
      .select('*, profiles(display_name, avatar_id)')
      .eq('squad_id', squadId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data.reverse();
  },

  async postMessage(squadId, message, emoji) {
    const user = await CanopyAuth.getCurrentUser();
    const { error } = await canopySupabase
      .from('squad_messages')
      .insert({ squad_id: squadId, student_id: user.id, message, emoji });
    if (error) throw error;
  },

  subscribeToMessages(squadId, callback) {
    return canopySupabase
      .channel(`squad_${squadId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'squad_messages', filter: `squad_id=eq.${squadId}` }, callback)
      .subscribe();
  }
};

// ==========================================
// 6. CanopyLeaderboard
// ==========================================
const CanopyLeaderboard = {
  async getStudents(limit = 10) {
    const { data, error } = await canopySupabase
      .from('profiles')
      .select('id, display_name, avatar_id, total_xp, squads(name)')
      .eq('role', 'student')
      .order('total_xp', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  },

  async getSquads(limit = 10) {
    const { data, error } = await canopySupabase
      .from('squads')
      .select('id, name, emblem, total_xp')
      .order('total_xp', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }
};

// ==========================================
// 7. CanopyBadges
// ==========================================
const CanopyBadges = {
  async getAll() {
    const { data, error } = await canopySupabase.from('badges').select('*');
    if (error) throw error;
    return data;
  },

  async getUnlockedForStudent(studentId) {
    const { data, error } = await canopySupabase
      .from('user_badges')
      .select('*, badges(*)')
      .eq('student_id', studentId);
    if (error) throw error;
    return data;
  },

  async unlock(studentId, badgeId) {
    const { error } = await canopySupabase.from('user_badges').insert({ student_id: studentId, badge_id: badgeId });
    if (error && error.code !== '23505') throw error; // Ignore unique constraint duplicate errors
  }
};

// ==========================================
// 8. CanopyNotifications
// ==========================================
const CanopyNotifications = {
  async create(userId, type, title, message) {
    const { error } = await canopySupabase.from('notifications').insert({ user_id: userId, type, title, message });
    if (error) throw error;
  },

  async getForUser() {
    const user = await CanopyAuth.getCurrentUser();
    const { data, error } = await canopySupabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async markAsRead(notificationId) {
    const { error } = await canopySupabase.from('notifications').update({ is_read: true }).eq('id', notificationId);
    if (error) throw error;
  },

  async markAllAsRead() {
    const user = await CanopyAuth.getCurrentUser();
    const { error } = await canopySupabase.from('notifications').update({ is_read: true }).eq('user_id', user.id);
    if (error) throw error;
  },

  subscribeToNotifications(callback) {
    CanopyAuth.getCurrentUser().then(user => {
      if (!user) return;
      canopySupabase
        .channel(`public:notifications:user_id=eq.${user.id}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, callback)
        .subscribe();
    });
  }
};

// ==========================================
// 9. CanopyTeacher
// ==========================================
const CanopyTeacher = {
  async getClassImpactStats() {
    const user = await CanopyAuth.getCurrentProfile();
    // In a real app, you'd filter by user.school_name. For this demo, we aggregate all.
    const { data, error } = await canopySupabase
      .from('xp_transactions')
      .select('category, amount');
    if (error) throw error;
    
    // Aggregate for dashboard
    return {
      wasteDivertedKg: data.filter(d => d.category === 'waste').reduce((a,b)=>a+b.amount, 0) / 10,
      treesPlanted: data.filter(d => d.category === 'biodiv').reduce((a,b)=>a+b.amount, 0) / 100,
      energySavedKwh: data.filter(d => d.category === 'energy').reduce((a,b)=>a+b.amount, 0) / 20
    };
  }
};

window.CanopyAuth = CanopyAuth;
window.CanopyProfile = CanopyProfile;
window.CanopyQuests = CanopyQuests;
window.CanopyXP = CanopyXP;
window.CanopySquads = CanopySquads;
window.CanopyLeaderboard = CanopyLeaderboard;
window.CanopyBadges = CanopyBadges;
window.CanopyNotifications = CanopyNotifications;
window.CanopyTeacher = CanopyTeacher;
