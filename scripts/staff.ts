// Makes a staff account, or gives one a new password and signs it out everywhere.
//   npm run staff
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import mongoose from 'mongoose';
import { saveStaff } from '../src/features/admin/staff';

let quiet = false;
// Hides what is typed after the question, so the password is never on the screen.
const screen = new Writable({ write(chunk, _encoding, done) { if (!quiet) process.stdout.write(chunk); done(); } });
const input = createInterface({ input: process.stdin, output: screen, terminal: true });

async function secret(question: string): Promise<string> {
  process.stdout.write(question);
  quiet = true;
  const answer = await input.question('');
  quiet = false;
  process.stdout.write('\n');
  return answer;
}

async function main() {
  if (!process.env.BETTER_AUTH_SECRET) throw new Error('BETTER_AUTH_SECRET is missing in .env.local.');
  const role = (await input.question('Who is it for? 1 = her (three buttons), 2 = you (everything): ')).trim();
  if (role !== '1' && role !== '2') throw new Error('Type 1 or 2.');
  const phone = await input.question('Phone number: ');
  const name = (await input.question('Name: ')).trim() || (role === '1' ? 'Owner' : 'Manager');
  const password = await secret('New password (8 characters or more, it is not shown): ');
  if (password !== (await secret('Again: '))) throw new Error('The two passwords are different.');

  const result = await saveStaff({ phone, name, role: role === '1' ? 'owner' : 'manager', password });
  console.log(result === 'added' ? 'Account made. Sign in at /admin.' : 'Password changed. Every phone was signed out.');
}

main()
  .catch((error: Error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => { input.close(); return mongoose.disconnect(); });
