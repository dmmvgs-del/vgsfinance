export function withCustomerDetails(lead) {
  const profile = lead.customerProfile;
  if (!lead.customerId || !profile) return lead;

  // Old assignment requests could replace an entire application with form defaults.
  const cleared = !lead.customerName?.trim() && !lead.phone?.trim() &&
    !lead.productName?.trim() && !(lead.requestedAmount > 0);
  const details = { ...lead };
  let fromProfile = false;
  for (const field of ['customerName', 'phone', 'email', 'city', 'employmentType', 'monthlyIncome']) {
    const value = field === 'customerName' ? profile.fullName : profile[field];
    const missing = !String(lead[field] ?? '').trim() ||
      (cleared && (field === 'employmentType' || field === 'monthlyIncome'));
    if (missing && String(value ?? '').trim()) {
      details[field] = value;
      fromProfile = true;
    }
  }
  if (cleared) {
    details.tenureMonths = null;
    if (!profile.employmentType) details.employmentType = null;
  }
  details.fromProfile = fromProfile;
  return details;
}
