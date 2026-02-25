import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/server/prisma';
import { cookies } from 'next/headers';
import { getSession, findUserById } from '@/server/auth-store';

// Helper to check if user is admin
async function isAdmin(req: NextRequest): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const sid = cookieStore.get('sid')?.value;
    if (!sid) return false;
    
    const session = await getSession(sid);
    if (!session) return false;
    
    // Check user role in database
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { role: true }
    });
    
    return user?.role === 'admin';
  } catch {
    return false;
  }
}

// GET /api/admin/feedback - List all feedbacks (admin only)
export async function GET(req: NextRequest) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status'); // 'unread' | 'read' | 'resolved' | null (all)
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    
    const where = status ? { status } : {};
    
    const [feedbacks, total] = await Promise.all([
      prisma.sLFeedback.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.sLFeedback.count({ where }),
    ]);
    
    return NextResponse.json({
      feedbacks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Admin feedback fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch feedbacks' }, { status: 500 });
  }
}

// PATCH /api/admin/feedback - Update feedback status (admin only)
export async function PATCH(req: NextRequest) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const body = await req.json();
    const { id, status } = body;
    
    if (!id || typeof id !== 'string') {
      return NextResponse.json({ error: 'Feedback ID is required' }, { status: 400 });
    }
    
    const validStatuses = ['pending', 'read', 'resolved'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    
    const feedback = await prisma.sLFeedback.update({
      where: { id },
      data: { status },
    });
    
    return NextResponse.json({ success: true, feedback });
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json({ error: 'Feedback not found' }, { status: 404 });
    }
    console.error('Admin feedback update error:', error);
    return NextResponse.json({ error: 'Failed to update feedback' }, { status: 500 });
  }
}

// DELETE /api/admin/feedback - Delete feedback (admin only)
export async function DELETE(req: NextRequest) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Feedback ID is required' }, { status: 400 });
    }
    
    await prisma.sLFeedback.delete({ where: { id } });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json({ error: 'Feedback not found' }, { status: 404 });
    }
    console.error('Admin feedback delete error:', error);
    return NextResponse.json({ error: 'Failed to delete feedback' }, { status: 500 });
  }
}
