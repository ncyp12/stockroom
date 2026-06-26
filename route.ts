import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'admin') {
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })
  }

  // Check if already seeded
  const count = await prisma.item.count()
  if (count > 0) {
    return NextResponse.json({ error: 'Already seeded' }, { status: 400 })
  }

  const adminHash = await bcrypt.hash('Admin123!', 10)
  const staffHash = await bcrypt.hash('Staff123!', 10)

  await prisma.user.upsert({
    where: { email: 'admin@stockroom.app' },
    update: {},
    create: { email: 'admin@stockroom.app', name: 'Admin', password: adminHash, role: 'admin' },
  })
  await prisma.user.upsert({
    where: { email: 'staff1@stockroom.app' },
    update: {},
    create: { email: 'staff1@stockroom.app', name: 'Lee', password: staffHash, role: 'staff' },
  })
  await prisma.user.upsert({
    where: { email: 'staff2@stockroom.app' },
    update: {},
    create: { email: 'staff2@stockroom.app', name: 'Sarah', password: staffHash, role: 'staff' },
  })

  return NextResponse.json({ ok: true, message: 'Seed complete. Run prisma db seed for full data.' })
}
