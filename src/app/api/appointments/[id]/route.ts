import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { updateAppointmentStatus, deleteAppointment } from '@/services/appointmentService';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';
import { AppointmentStatus } from '@/types';

const uuidSchema = z.string().uuid('Invalid appointment ID');
const patchSchema = z.object({
  status: z.enum(['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled']),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const { id } = await params;
    const validId = uuidSchema.parse(id);
    const { status } = patchSchema.parse(json);

    const updated = await updateAppointmentStatus(validId, status as AppointmentStatus);

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_APPOINTMENT_STATUS',
      entityType: 'appointment',
      entityId: validId,
      metadata: { status },
    });

    return NextResponse.json({ success: true, appointment: updated });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request parameters', details: err.issues },
        { status: 400 }
      );
    }
    console.error('Appointment status update error:', err);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const validId = uuidSchema.parse(id);

    await deleteAppointment(validId);

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'DELETE_APPOINTMENT',
      entityType: 'appointment',
      entityId: validId,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid appointment ID' }, { status: 400 });
    }
    console.error('Appointment delete error:', err);
    return NextResponse.json({ error: 'Failed to delete appointment' }, { status: 500 });
  }
}
