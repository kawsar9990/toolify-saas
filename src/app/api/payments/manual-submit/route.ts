import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
      console.error('Missing Supabase env vars for manual-submit route');
      return NextResponse.json(
        { message: 'Server configuration error.' },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const cookieStore = await cookies();
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { message: 'Please log in first to submit payment.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const billingCycle = body?.billingCycle === 'yearly' ? 'yearly' : 'monthly';
    const paymentMethod = String(
      body?.paymentMethod || body?.method || 'bkash'
    )
      .trim()
      .toLowerCase();
    const senderNumber = String(body?.senderNumber || '').trim();
    const transactionId = String(body?.transactionId || '')
      .trim()
      .toUpperCase();
    const amount = Number(body?.amount);

    if (!['bkash', 'nagad'].includes(paymentMethod)) {
      return NextResponse.json(
        { message: 'Please select bKash or Nagad.' },
        { status: 400 }
      );
    }

    if (senderNumber.length < 8) {
      return NextResponse.json(
        { message: 'Please enter a valid sender wallet number.' },
        { status: 400 }
      );
    }

    if (transactionId.length < 6) {
      return NextResponse.json(
        { message: 'Please enter a valid Transaction ID (TrxID).' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { message: 'Invalid payment amount.' },
        { status: 400 }
      );
    }

    const { data: existing, error: existingError } = await supabaseAdmin
      .from('membership_payments')
      .select('id, status')
      .eq('transaction_id', transactionId)
      .maybeSingle();

    if (existingError) {
      console.error('manual-submit lookup error:', existingError);
    }

    if (existing) {
      return NextResponse.json(
        { message: 'This Transaction ID has already been submitted.' },
        { status: 409 }
      );
    }

    const { data: inserted, error } = await supabaseAdmin
      .from('membership_payments')
      .insert({
        user_id: user.id,
        user_email: user.email || '',
        plan_tier: 'pro',
        billing_cycle: billingCycle,
        amount,
        currency: 'BDT',
        payment_method: paymentMethod,
        sender_number: senderNumber,
        transaction_id: transactionId,
        status: 'pending',
      })
      .select('id, status, transaction_id')
      .single();

    if (error) {
      console.error('manual-submit insert error:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });

      return NextResponse.json(
        {
          message: `Failed to save payment request: ${error.message}`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        payment: inserted,
        message:
          'Payment submitted for verification. Pro will be activated once approved.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('manual-submit unexpected error:', err);
    return NextResponse.json(
      { message: 'Server error while submitting payment.' },
      { status: 500 }
    );
  }
}