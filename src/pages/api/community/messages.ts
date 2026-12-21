// src/pages/api/community/messages.ts
import type { APIRoute } from 'astro';
import { getPool, runMigrations } from '../../../backend/db';
import { verifySession } from '../../../backend/auth';

export const prerender = false;

let cachedMembersMeta: {
  expiresAt: number;
  seniors: any[];
  totalMembers: number;
  snippets: any[];
} | null = null;

export const GET: APIRoute = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const channelSlug = (url.searchParams.get('channel') || 'canada').trim() || 'canada';
    const isPollOnly = url.searchParams.get('mode') === 'poll';

    const pool = getPool();
    const runFeedQueries = async () => {
      const messagesPromise = pool.query(
        `SELECT id, channel_slug, user_id, sender_name, sender_avatar, is_verified_senior, content, reactions, created_at
         FROM (
           SELECT id, channel_slug, user_id, sender_name, sender_avatar, is_verified_senior, content, reactions, created_at
           FROM chat_messages
           WHERE channel_slug = $1
           ORDER BY created_at DESC, id DESC
           LIMIT 50
         ) recent
         ORDER BY created_at ASC, id ASC`,
        [channelSlug]
      );

      if (isPollOnly && cachedMembersMeta && Date.now() < cachedMembersMeta.expiresAt) {
        const messagesRes = await messagesPromise;
        return {
          messagesRes,
          seniors: cachedMembersMeta.seniors,
          totalMembers: cachedMembersMeta.totalMembers,
          snippets: cachedMembersMeta.snippets
        };
      }

      const [messagesRes, membersRes, statsRes, snippetsRes] = await Promise.all([
        messagesPromise,
        pool.query(
          `SELECT DISTINCT ON (name) id, name, avatar_url, role, status
           FROM (
             SELECT 
               id, 
               TRIM(first_name || ' ' || COALESCE(last_name, '')) as name, 
               '' as avatar_url, 
               CASE 
                 WHEN first_name ILIKE '%prashant%' OR first_name ILIKE '%lellwyn%' THEN 'Admin'
                 ELSE 'Member'
               END as role,
               'Online' as status 
             FROM seekers 
             WHERE first_name IS NOT NULL AND TRIM(first_name) != ''
               AND COALESCE(is_test, false) = false
           ) members
           ORDER BY name ASC
           LIMIT 12`
        ),
        pool.query(`SELECT COUNT(*)::int as seeker_count FROM seekers WHERE COALESCE(is_test, false) = false`),
        pool.query(
          `SELECT DISTINCT ON (channel_slug) channel_slug, user_id, content, sender_name, created_at
           FROM chat_messages
           ORDER BY channel_slug, created_at DESC, id DESC`
        )
      ]);

      const seekerCount = parseInt(String(statsRes.rows[0]?.seeker_count || '0'), 10);
      cachedMembersMeta = {
        expiresAt: Date.now() + 20000,
        seniors: membersRes.rows,
        totalMembers: seekerCount,
        snippets: snippetsRes.rows
      };

      return {
        messagesRes,
        seniors: membersRes.rows,
        totalMembers: seekerCount,
        snippets: snippetsRes.rows
      };
    };

    let feed;
    try {
      feed = await runFeedQueries();
    } catch (qErr: any) {
      if (qErr?.code === '42P01') {
        await runMigrations();
        feed = await runFeedQueries();
      } else {
        throw qErr;
      }
    }

    return new Response(JSON.stringify({
      success: true,
      channel: channelSlug,
      messages: feed.messagesRes.rows,
      seniors: feed.seniors,
      snippets: feed.snippets,
      stats: {
        online_seniors: feed.seniors.length,
        total_members: feed.totalMembers
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    });

  } catch (err: any) {
    console.error('[Community GET /messages]', err);
    return new Response(JSON.stringify({ success: false, message: 'Failed to fetch community feed.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    await runMigrations();

    // Check verified server session cookie
    let authUser: any = null;
    const cookieHeader = request.headers.get('Cookie') || '';
    const match = cookieHeader.match(/(?:travltik_sid)=([^;]+)/);
    if (match && match[1]) {
      const authResult = await verifySession(match[1]);
      if (authResult) authUser = authResult;
    }

    const body = await request.json().catch(() => ({}));
    const {
      channel_slug = 'canada',
      content,
      user_type
    } = body;

    // Strict Access Control Rule:
    // 1. Experts / Service Providers cannot participate in community chats (API-enforced)
    if ((authUser && authUser.type === 'expert') || user_type === 'expert') {
      return new Response(JSON.stringify({
        success: false,
        message: 'Experts and service providers cannot participate in community chat. A Traveller account is required.'
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
      });
    }

    // 2. Only authenticated Travellers (seekers) can send messages
    if (!authUser || authUser.type !== 'seeker') {
      return new Response(JSON.stringify({
        success: false,
        message: 'Please log in with a Traveller account to send messages.'
      }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
      });
    }

    const cleanContent = typeof content === 'string' ? content.trim() : '';
    if (!cleanContent) {
      return new Response(JSON.stringify({ success: false, message: 'Message content cannot be empty.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
      });
    }
    if (cleanContent.length > 2000) {
      return new Response(JSON.stringify({ success: false, message: 'Message is too long (max 2000 characters).' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
      });
    }

    const finalSenderName =
      `${authUser.user.first_name || ''} ${authUser.user.last_name || ''}`.trim() ||
      authUser.user.email?.split('@')[0] ||
      'Traveller';
    const finalUserId = `seeker_${authUser.user.id}`;
    const finalAvatar =
      authUser.user.profile_photo ||
      authUser.user.avatar_url ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(finalSenderName)}&background=581db5&color=fff&bold=true`;

    const pool = getPool();
    const insertRes = await pool.query(
      `INSERT INTO chat_messages (channel_slug, user_id, sender_name, sender_avatar, is_verified_senior, content, reactions, created_at)
       VALUES ($1, $2, $3, $4, false, $5, '[]'::jsonb, NOW())
       RETURNING id, channel_slug, user_id, sender_name, sender_avatar, is_verified_senior, content, reactions, created_at`,
      [String(channel_slug || 'canada').slice(0, 100), finalUserId, finalSenderName, finalAvatar, cleanContent]
    );

    return new Response(JSON.stringify({
      success: true,
      message: insertRes.rows[0]
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    });

  } catch (err: any) {
    console.error('[Community POST /messages]', err);
    return new Response(JSON.stringify({ success: false, message: err?.message || 'Failed to send message.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    });
  }
};
