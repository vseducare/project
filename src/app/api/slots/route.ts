import { NextRequest } from 'next/server';
import { listClassSlots, listTeachers } from '@/lib/db';
import { COURSE_CATALOG } from '@/data/mockData';

export async function GET(request: NextRequest) {
  try {
    const courseId = request.nextUrl.searchParams.get('courseId') || undefined;
    const date = request.nextUrl.searchParams.get('date') || undefined;
    const includeAll = request.nextUrl.searchParams.get('includeAll') === '1';

    const [slots, teachers] = await Promise.all([
      listClassSlots({
        courseId,
        date,
        onlyAvailable: !includeAll,
        includeInactive: includeAll,
      }),
      listTeachers(),
    ]);

    return Response.json({
      slots,
      courses: COURSE_CATALOG,
      teachers: teachers.filter((t) => includeAll || t.active),
    });
  } catch {
    return Response.json({ error: 'Failed to load available class slots.' }, { status: 500 });
  }
}
