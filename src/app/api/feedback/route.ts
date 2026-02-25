import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/server/prisma';
import crypto from 'crypto';

// Rate limiting: max 5 submissions per IP per hour
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 5;
const RATE_WINDOW = 60 * 60 * 1000; // 1 hour

function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip + process.env.DATABASE_URL).digest('hex').slice(0, 16);
}

function checkRateLimit(ipHash: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ipHash);
  
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ipHash, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }
  
  if (entry.count >= RATE_LIMIT) {
    return false;
  }
  
  entry.count++;
  return true;
}

// POST /api/feedback - Submit new feedback (public)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { content, email, username, category } = body;
    
    // Validation
    if (!content || typeof content !== 'string') {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }
    
    if (content.length < 10) {
      return NextResponse.json({ error: 'Feedback must be at least 10 characters' }, { status: 400 });
    }
    
    if (content.length > 2000) {
      return NextResponse.json({ error: 'Feedback must be less than 2000 characters' }, { status: 400 });
    }
    
    const validCategories = ['bug', 'suggestion', 'complaint', 'other'];
    const feedbackCategory = validCategories.includes(category) ? category : 'suggestion';
    
    // Get IP for rate limiting
    const forwarded = req.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : req.headers.get('x-real-ip') || 'unknown';
    const ipHash = hashIp(ip);
    
    // Check rate limit
    if (!checkRateLimit(ipHash)) {
      return NextResponse.json({ error: 'Too many submissions. Please try again later.' }, { status: 429 });
    }
    
    // Get user agent
    const userAgent = req.headers.get('user-agent')?.slice(0, 500) || null;
    
    // Create feedback in database
    const feedback = await prisma.sLFeedback.create({
      data: {
        content: content.trim(),
        username: username?.trim() || null,
        category: feedbackCategory,
        ipHash,
        userAgent,
      },
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Thank you for your feedback!',
      id: feedback.id 
    });
    
  } catch (error) {
    console.error('Feedback submission error:', error);
    return NextResponse.json({ error: 'Failed to submit feedback' }, { status: 500 });
  }
}
