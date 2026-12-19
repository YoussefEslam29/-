/** `owner` is her: the three switches and adding things. `manager` can do everything. */
export type Role = 'owner' | 'manager';
export type Staff = { id: string; name: string; role: Role };

export const allowed = (staff: Staff | null, role: Role): staff is Staff =>
  staff !== null && (role === 'owner' || staff.role === 'manager');
