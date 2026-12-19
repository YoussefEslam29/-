import { getAuth, missingForStaff } from '@/lib/auth';

async function handle(request: Request): Promise<Response> {
  if (missingForStaff().length > 0) return Response.json({ message: 'Not set up' }, { status: 503 });
  return (await getAuth()).handler(request);
}

export { handle as GET, handle as POST };
