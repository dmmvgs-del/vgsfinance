import { useState } from 'react';
import { API_BASE_URL } from '../config/api';

export default function EmployeeAssignment({ lead, employees, currentId, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const assigned = lead.assignedTo && lead.assignedTo !== 'Unassigned';
  const matches = employees.filter(emp => lead.assignedEmployeeId
    ? emp.id === lead.assignedEmployeeId
    : assigned && emp.fullName === lead.assignedTo);
  const selected = matches.length === 1 ? matches[0] : null;
  const me = employees.find(emp => emp.id === currentId);
  const role = emp => emp.role.replaceAll('_', ' ').toLowerCase();

  async function assign(id) {
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/leads/${encodeURIComponent(lead.id)}/assignment`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: id || null })
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not save assignment.');
      onSaved(lead.id, result.data);
    } catch (err) {
      setError(err instanceof SyntaxError ? 'Assignment unavailable. Refresh and retry.' : err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-44 space-y-1 text-left">
      <select
        aria-label={`Assign employee for ${lead.id}`}
        className="w-full rounded-lg border border-sky-200 bg-sky-50 px-2 py-2 text-xs font-bold text-[#0A5C80] cursor-pointer disabled:opacity-60"
        disabled={saving || !employees.length}
        value={selected?.id || (assigned ? 'legacy' : '')}
        onChange={event => assign(event.target.value)}
      >
        <option value="">{assigned ? 'Unassign' : 'Select employee'}</option>
        {assigned && !selected && <option disabled value="legacy">{lead.assignedTo}</option>}
        {employees.map(emp => (
          <option key={emp.id} value={emp.id}>
            {emp.fullName}{emp.id === currentId ? ' (You)' : ''} — {role(emp)}
            {employees.some(other => other.id !== emp.id && other.fullName === emp.fullName) ? ' · ' + emp.id : ''}
          </option>
        ))}
      </select>
      {saving ? <span role="status">Saving...</span> : !employees.length ? (
        <span className="text-xs text-amber-800">No employees available. Refresh to retry.</span>
      ) : selected ? (
        <div className="text-[11px] capitalize text-slate-600">{role(selected)} · {selected.id}</div>
      ) : !assigned && me ? (
        <button type="button" className="text-[11px] font-bold text-green-800 hover:underline" onClick={() => assign(me.id)}>Assign to me</button>
      ) : null}
      {error && <div role="alert" className="text-xs text-rose-700">{error}</div>}
    </div>
  );
}
