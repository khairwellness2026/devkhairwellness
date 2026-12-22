import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { addAppointmentNote, getAppointmentNotes } from '@/services/appointmentService';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const uuidSchema = z.string().uuid('Invalid appointment ID');
const noteSchema = z.object({
  note: z.string().trim().min(1, 'Note cannot be empty').max(1500),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const validId = uuidSchema.parse(id);
    const notes = await getAppointmentNotes(validId);
    return NextResponse.json({ notes });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid appointment ID' }, { status: 400 });
    }
    console.error('Load appointment notes error:', err);
    return NextResponse.json({ error: 'Failed to load notes' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const { id } = await params;
    const validId = uuidSchema.parse(id);
    const { note } = noteSchema.parse(rawBody);

    const created = await addAppointmentNote(validId, note, session.id);

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'ADD_APPOINTMENT_NOTE',
      entityType: 'appointment',
      entityId: validId,
    });

    return NextResponse.json({
      success: true,
      note: {
        ...created,
        created_by_email: session.email,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid note' }, { status: 400 });
    }
    console.error('Add appointment note error:', err);
    return NextResponse.json({ error: 'Failed to save note' }, { status: 500 });
  }
}
