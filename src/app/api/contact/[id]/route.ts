import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { updateContactStatus, deleteContactSubmission } from '@/services/enquiryService';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';
import { SubmissionStatus } from '@/types';

const uuidSchema = z.string().uuid('Invalid enquiry ID');
const patchSchema = z.object({
  status: z.enum(['New', 'Contacted', 'Archived']),
  internal_notes: z.string().max(2000).optional(),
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
    const { status, internal_notes } = patchSchema.parse(await req.json());

    const updated = await updateContactStatus(validId, status as SubmissionStatus, internal_notes);

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_ENQUIRY_STATUS',
      entityType: 'contact_submission',
      entityId: validId,
      metadata: { status },
    });

    return NextResponse.json({ success: true, submission: updated });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: err.issues }, { status: 400 });
    }
    console.error('Update enquiry error:', err);
    return NextResponse.json({ error: 'Failed to update enquiry' }, { status: 500 });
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
    await deleteContactSubmission(validId);

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'DELETE_ENQUIRY',
      entityType: 'contact_submission',
      entityId: validId,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid enquiry ID' }, { status: 400 });
    }
    console.error('Delete enquiry error:', err);
    return NextResponse.json({ error: 'Failed to delete enquiry' }, { status: 500 });
  }
}
