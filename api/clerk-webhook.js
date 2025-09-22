/**
 * Clerk webhook handler to sync new users to Supabase
 * This ensures all new signups are immediately reflected in the live counter
 */

import { createClient } from '@supabase/supabase-js';
import { Webhook } from 'svix';

// Supabase config
const supabase = createClient(
  process.env.VITE_SUPABASE_URL || 'https://ipdeztlhknzcjjtzjpri.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
    if (!WEBHOOK_SECRET) {
      console.error('❌ CLERK_WEBHOOK_SECRET not found');
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }

    // Verify webhook signature
    const wh = new Webhook(WEBHOOK_SECRET);
    const payload = wh.verify(JSON.stringify(req.body), {
      'svix-id': req.headers['svix-id'],
      'svix-timestamp': req.headers['svix-timestamp'],
      'svix-signature': req.headers['svix-signature'],
    });

    const { type, data } = payload;
    console.log(`🔔 Received Clerk webhook: ${type}`);

    // Handle user creation
    if (type === 'user.created') {
      const clerkUser = data;
      
      console.log(`👤 New user created: ${clerkUser.id}`);
      
      // Create user profile in Supabase
      const { data: newProfile, error } = await supabase
        .from('user_profiles')
        .insert({
          user_id: clerkUser.id,
          role: 'community', // Default role
          username: clerkUser.username || clerkUser.email_addresses?.[0]?.email_address?.split('@')[0],
          avatar_url: clerkUser.image_url,
          og_badge: false,
          verified_socials: {}
        })
        .select()
        .single();

      if (error) {
        console.error(`❌ Failed to create user profile for ${clerkUser.id}:`, error);
        return res.status(500).json({ error: 'Failed to create user profile' });
      }

      console.log(`✅ User profile created for ${clerkUser.id}`);

      // Force refresh site stats cache
      try {
        const { error: cacheError } = await supabase.rpc('rebuild_site_stats_cache');
        if (cacheError) {
          console.warn('⚠️ Failed to refresh site stats cache:', cacheError);
        } else {
          console.log('✅ Site stats cache refreshed');
        }
      } catch (cacheError) {
        console.warn('⚠️ Cache refresh error:', cacheError);
      }

      return res.status(200).json({ 
        success: true, 
        message: 'User profile created',
        userId: clerkUser.id 
      });
    }

    // Handle user updates
    if (type === 'user.updated') {
      const clerkUser = data;
      
      console.log(`🔄 User updated: ${clerkUser.id}`);
      
      // Update user profile in Supabase
      const { error } = await supabase
        .from('user_profiles')
        .update({
          username: clerkUser.username || clerkUser.email_addresses?.[0]?.email_address?.split('@')[0],
          avatar_url: clerkUser.image_url,
        })
        .eq('user_id', clerkUser.id);

      if (error) {
        console.error(`❌ Failed to update user profile for ${clerkUser.id}:`, error);
        return res.status(500).json({ error: 'Failed to update user profile' });
      }

      console.log(`✅ User profile updated for ${clerkUser.id}`);
      return res.status(200).json({ success: true, message: 'User profile updated' });
    }

    // Handle user deletion
    if (type === 'user.deleted') {
      const clerkUser = data;
      
      console.log(`🗑️ User deleted: ${clerkUser.id}`);
      
      // Delete user profile from Supabase
      const { error } = await supabase
        .from('user_profiles')
        .delete()
        .eq('user_id', clerkUser.id);

      if (error) {
        console.error(`❌ Failed to delete user profile for ${clerkUser.id}:`, error);
        return res.status(500).json({ error: 'Failed to delete user profile' });
      }

      console.log(`✅ User profile deleted for ${clerkUser.id}`);

      // Force refresh site stats cache
      try {
        await supabase.rpc('rebuild_site_stats_cache');
        console.log('✅ Site stats cache refreshed after user deletion');
      } catch (cacheError) {
        console.warn('⚠️ Cache refresh error:', cacheError);
      }

      return res.status(200).json({ success: true, message: 'User profile deleted' });
    }

    // For other webhook types, just acknowledge
    return res.status(200).json({ success: true, message: 'Webhook received' });

  } catch (error) {
    console.error('❌ Webhook error:', error);
    return res.status(400).json({ error: 'Invalid webhook' });
  }
}



