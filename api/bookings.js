import { createClient } from '@supabase/supabase-js';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const memoryRequests = new Map();
let upstashLimiter;

const sendJson = (res, status, payload, headers = {}) => {
    res.status(status);
    Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value));
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.json(payload);
};

const getClientIp = (req) => {
    const realIp = req.headers['x-real-ip'];
    const forwardedFor = req.headers['x-forwarded-for'];
    const forwardedIp = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor?.split(',')[0];
    return (realIp || forwardedIp || 'unknown').trim();
};

const getLimiter = () => {
    const url = globalThis.process.env.UPSTASH_REDIS_REST_URL;
    const token = globalThis.process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url && !token) return null;
    if (!url || !token) throw new Error('Both Upstash Redis environment variables must be configured.');

    if (!upstashLimiter) {
        upstashLimiter = new Ratelimit({
            redis: new Redis({ url, token }),
            limiter: Ratelimit.slidingWindow(MAX_REQUESTS, '10 m'),
            prefix: 'tahak:booking',
        });
    }
    return upstashLimiter;
};

const checkRateLimit = async (ip) => {
    const limiter = getLimiter();
    if (limiter) {
        const result = await limiter.limit(ip);
        return {
            allowed: result.success,
            retryAfter: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
        };
    }

    const now = Date.now();
    const recentRequests = (memoryRequests.get(ip) || []).filter(timestamp => timestamp > now - WINDOW_MS);
    if (recentRequests.length >= MAX_REQUESTS) {
        memoryRequests.set(ip, recentRequests);
        return {
            allowed: false,
            retryAfter: Math.max(1, Math.ceil((recentRequests[0] + WINDOW_MS - now) / 1000)),
        };
    }

    recentRequests.push(now);
    memoryRequests.set(ip, recentRequests);
    if (memoryRequests.size > 1000) {
        for (const [key, timestamps] of memoryRequests) {
            if (!timestamps.some(timestamp => timestamp > now - WINDOW_MS)) memoryRequests.delete(key);
        }
    }
    return { allowed: true, retryAfter: 0 };
};

const parseBody = (body) => {
    const parsed = typeof body === 'string' ? JSON.parse(body) : body;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
};

const awardSeeds = async (supabase, userId, amount, source) => {
    if (!userId || amount <= 0) return;

    try {
        const { data: existing, error: lookupError } = await supabase
            .from('seeds')
            .select('total_seeds, lifetime_seeds')
            .eq('user_id', userId)
            .maybeSingle();

        if (lookupError) throw lookupError;

        const balanceResult = existing
            ? await supabase.from('seeds').update({
                total_seeds: existing.total_seeds + amount,
                lifetime_seeds: existing.lifetime_seeds + amount,
            }).eq('user_id', userId)
            : await supabase.from('seeds').insert({
                user_id: userId,
                total_seeds: amount,
                lifetime_seeds: amount,
            });

        if (balanceResult.error) throw balanceResult.error;

        const { error: transactionError } = await supabase.from('seed_transactions').insert({
            user_id: userId,
            amount,
            source,
        });
        if (transactionError) throw transactionError;
    } catch (error) {
        console.warn('Booking seed award failed silently:', error);
    }
};

const getManilaDate = () => new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
}).format(new Date());

const validateBooking = (booking) => {
    const fullName = typeof booking.fullName === 'string' ? booking.fullName.trim() : '';
    const email = typeof booking.email === 'string' ? booking.email.trim() : '';
    const phone = typeof booking.phone === 'string' ? booking.phone.trim() : '';
    const date = typeof booking.date === 'string' ? booking.date : '';
    const guestCount = Number.parseInt(booking.guests, 10);
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneDigits = phone.replace(/\D/g, '').length;

    if (fullName.length < 3 || fullName.length > 120) return 'Please enter a valid full name.';
    if (!emailPattern.test(email) || email.length > 254) return 'Please enter a valid email address.';
    if (!/^\+?[0-9\s()-]+$/.test(phone) || phoneDigits < 10 || phoneDigits > 15) {
        return 'Please enter a valid 10–15 digit phone number.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Please select a valid travel date.';

    const requestedDate = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(requestedDate.getTime()) || requestedDate.toISOString().slice(0, 10) !== date) {
        return 'Please select a valid travel date.';
    }
    const minimumDate = new Date(`${getManilaDate()}T00:00:00Z`);
    minimumDate.setUTCDate(minimumDate.getUTCDate() + 3);
    const maximumDate = new Date(`${getManilaDate()}T00:00:00Z`);
    maximumDate.setUTCFullYear(maximumDate.getUTCFullYear() + 1);
    if (date < minimumDate.toISOString().slice(0, 10) || date > maximumDate.toISOString().slice(0, 10)) {
        return 'Please select a travel date between 3 days and 1 year from today.';
    }
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 30) {
        return 'Please enter a valid number of guests.';
    }
    if (booking.requests != null && (typeof booking.requests !== 'string' || booking.requests.length > 10000)) {
        return 'Please shorten your special requests and try again.';
    }

    return '';
};

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return sendJson(res, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
    }

    let rateLimit;
    try {
        rateLimit = await checkRateLimit(getClientIp(req));
    } catch (error) {
        console.error('Booking rate limiter failed:', error);
        return sendJson(res, 503, { error: 'Booking requests are temporarily unavailable. Please try again shortly.' });
    }

    if (!rateLimit.allowed) {
        return sendJson(res, 429, {
            error: 'Too many booking requests. Please wait a few minutes before trying again.',
            retryAfter: rateLimit.retryAfter,
        }, { 'Retry-After': String(rateLimit.retryAfter) });
    }

    let booking;
    try {
        booking = parseBody(req.body);
    } catch {
        return sendJson(res, 400, { error: 'Invalid booking request.' });
    }
    if (!booking) return sendJson(res, 400, { error: 'Invalid booking request.' });

    const validationError = validateBooking(booking);
    if (validationError) return sendJson(res, 400, { error: validationError });

    const supabaseUrl = globalThis.process.env.SUPABASE_URL || globalThis.process.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = globalThis.process.env.SUPABASE_ANON_KEY || globalThis.process.env.VITE_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
        return sendJson(res, 500, { error: 'Booking service is not configured.' });
    }

    try {
        const authorization = req.headers.authorization;
        const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
        const supabase = createClient(supabaseUrl, supabaseAnonKey, accessToken ? {
            global: { headers: { Authorization: `Bearer ${accessToken}` } },
            auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        } : {
            auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        });

        let userId = null;
        if (accessToken) {
            const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
            if (authError || !user) return sendJson(res, 401, { error: 'Your session has expired. Please sign in again.' });
            userId = user.id;
        }

        const packageId = booking.packageId == null ? null : Number(booking.packageId);
        const redeemSeeds = Boolean(booking.redeemSeeds);
        if (packageId !== null && !Number.isSafeInteger(packageId)) {
            return sendJson(res, 400, { error: 'The selected package is invalid.' });
        }

        const baseRequests = booking.requests?.trim() || '';
        const { data: createdBooking, error: insertError } = await supabase.from('bookings').insert({
            user_id: userId,
            full_name: booking.fullName.trim(),
            email: booking.email.trim(),
            phone: booking.phone.trim(),
            booking_date: booking.date,
            guests_count: Number.parseInt(booking.guests, 10) || 2,
            package_id: packageId,
            custom_activities: booking.customActivities || null,
            requests: baseRequests || null,
            status: 'Pending',
        }).select('id').single();

        if (insertError) {
            console.error('Failed to insert booking:', insertError);
            const databaseMessage = [insertError.message, insertError.details, insertError.hint].filter(Boolean).join(' ');
            const constraint = ['bookings_booking_date_check', 'bookings_phone_check', 'bookings_email_check']
                .find(name => databaseMessage.includes(name));
            return sendJson(res, 400, {
                error: constraint ? databaseMessage : 'Unable to submit your booking. Please try again or reach out to our team.',
                constraint: constraint || null,
            });
        }

        let redeemedSeeds = false;
        if (userId && redeemSeeds) {
            const { data: seedRow, error: seedError } = await supabase
                .from('seeds')
                .select('total_seeds')
                .eq('user_id', userId)
                .maybeSingle();

            if (seedError) {
                console.error('Could not check booking seed balance:', seedError);
            } else if (seedRow && Number(seedRow.total_seeds) >= 500) {
                const { data: updatedSeed, error: balanceError } = await supabase
                    .from('seeds')
                    .update({ total_seeds: Number(seedRow.total_seeds) - 500 })
                    .eq('user_id', userId)
                    .eq('total_seeds', seedRow.total_seeds)
                    .select('total_seeds')
                    .maybeSingle();

                if (balanceError) {
                    console.error('Could not redeem booking seeds:', balanceError);
                } else if (updatedSeed) {
                    const { error: redemptionError } = await supabase.from('seed_transactions').insert({
                        user_id: userId,
                        amount: -500,
                        source: 'redemption',
                    });

                    if (redemptionError) {
                        console.error('Could not record seed redemption:', redemptionError);
                        const { error: refundError } = await supabase.from('seeds')
                            .update({ total_seeds: Number(seedRow.total_seeds) })
                            .eq('user_id', userId)
                            .eq('total_seeds', updatedSeed.total_seeds);
                        if (refundError) console.error('Could not restore seeds after failed redemption:', refundError);
                    } else {
                        const redemptionNote = '[🌱 500 Seeds Redeemed: 5% Discount Applied]';
                        const { error: noteError } = await supabase.from('bookings')
                            .update({ requests: [baseRequests, redemptionNote].filter(Boolean).join('\n') })
                            .eq('id', createdBooking.id);
                        if (noteError) console.error('Could not add redemption note to booking:', noteError);
                        redeemedSeeds = true;
                    }
                }
            }
        }

        // Award 100 seeds for authenticated users who submit a booking.
        if (userId) {
            await awardSeeds(supabase, userId, 100, 'booking');
        }

        return sendJson(res, 201, { message: 'Booking request received.', redeemedSeeds });
    } catch (error) {
        console.error('Booking submission failed:', error);
        return sendJson(res, 502, { error: 'Unable to submit your booking. Please try again or reach out to our team.' });
    }
}
