import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { requirePermission, logAdminAudit } from '@/lib/rbac';
import { sendEmail } from '@/lib/email';

export async function GET() {
  const actor = await requirePermission('MANAGE_STAFF');
  if (!actor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const [staff, invitations, auditLogs] = await Promise.all([
    prisma.adminUser.findMany({
      select: { id: true, name: true, email: true, role: true, status: true, jobTitle: true, lastLoginAt: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.staffInvitation.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 40 }),
  ]);

  return NextResponse.json({ staff, invitations, auditLogs });
}

export async function POST(req: Request) {
  const actor = await requirePermission('MANAGE_STAFF');
  if (!actor) return NextResponse.json({ error: 'Forbidden: SUPER_ADMIN required' }, { status: 403 });

  try {
    const body = await req.json();

    // Send Staff Invitation
    if (body.action === 'INVITE') {
      if (!body.email?.trim() || !body.name?.trim()) {
        return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
      }
      const inv = await prisma.staffInvitation.create({
        data: {
          email: body.email.toLowerCase().trim(),
          name: body.name.trim(),
          role: body.role || 'ORDER_MANAGER',
          invitedBy: actor.name,
        },
      });
      await logAdminAudit(actor, 'INVITE_STAFF', inv.id, `${inv.email} as ${inv.role}`);
      await sendEmail({
        to: inv.email,
        subject: `You are invited to Anvika Bakers Admin (${inv.role})`,
        html: `<p>Hi ${inv.name},</p><p>${actor.name} invited you to the Anvika Bakers Admin Console as <strong>${inv.role}</strong>.</p>`,
      });
      return NextResponse.json({ invitation: inv }, { status: 201 });
    }

    // Direct Staff Account Creation
    const { name, email, password, role, jobTitle } = body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return NextResponse.json({ error: 'Name, email, and password (min 6 chars) required.' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.adminUser.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        role: role || 'ORDER_MANAGER',
        jobTitle: jobTitle || 'Team Member',
      },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
    });

    await logAdminAudit(actor, 'CREATE_STAFF_USER', created.id, `${created.email} (${created.role})`);
    await sendEmail({
      to: created.email,
      subject: `Your Anvika Bakers Staff Account (${created.role})`,
      html: `<p>Hi ${created.name},</p><p>Your Anvika Bakers Admin/Staff account has been created with role <strong>${created.role}</strong>. You can now sign in at /admin/login using your email.</p>`,
    });
    return NextResponse.json({ staff: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create staff user', details: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const actor = await requirePermission('MANAGE_STAFF');
  if (!actor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id, status, role, revokeInvitationId } = await req.json();

  if (revokeInvitationId) {
    await prisma.staffInvitation.update({
      where: { id: revokeInvitationId },
      data: { status: 'REVOKED' },
    });
    return NextResponse.json({ success: true });
  }

  if (!id || id === actor.id) {
    return NextResponse.json({ error: 'Cannot modify your own role or status.' }, { status: 400 });
  }

  const updated = await prisma.adminUser.update({
    where: { id },
    data: {
      ...(status && { status }),
      ...(role && { role }),
    },
    select: { id: true, name: true, email: true, role: true, status: true },
  });

  await logAdminAudit(actor, 'UPDATE_STAFF_ACCOUNT', id, `Status: ${updated.status}, Role: ${updated.role}`);
  return NextResponse.json({ staff: updated });
}

export async function DELETE(req: Request) {
  const actor = await requirePermission('MANAGE_STAFF');
  if (!actor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id || id === actor.id) {
    return NextResponse.json({ error: 'Cannot delete yourself or missing ID.' }, { status: 400 });
  }

  await prisma.adminUser.delete({ where: { id } });
  await logAdminAudit(actor, 'DELETE_STAFF_USER', id);
  return NextResponse.json({ success: true });
}
