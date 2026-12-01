import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { updateAppointmentStatus } from '@/services/appointmentService';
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

  try {
    const { id } = await params;
    const validId = uuidSchema.parse(id);

    const json = await req.json();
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
