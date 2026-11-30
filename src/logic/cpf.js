// CPF contribution math (Singapore). Pure functions, rates per CPF Board.
// Assumes: employee age 35 or below, Ordinary Wages, 2026 wage ceiling.

export const EMPLOYEE_RATE = 0.2;
export const EMPLOYER_RATE = 0.17;
export const OW_CEILING = 8000; // monthly Ordinary Wage ceiling from Jan 2026

// Allocation of the total contribution for age <= 35.
export const ALLOCATION = { oa: 0.6217, sa: 0.1621, ma: 0.2162 };

/** Contribution breakdown for a gross monthly wage. */
export function cpfBreakdown(grossMonthly) {
  const gross = Math.max(0, grossMonthly);
  const wage = Math.min(gross, OW_CEILING);
  const employee = wage * EMPLOYEE_RATE;
  const employer = wage * EMPLOYER_RATE;
  const total = employee + employer;
  return {
    wage,
    employee,
    employer,
    total,
    takeHome: gross - employee,
    oa: total * ALLOCATION.oa,
    sa: total * ALLOCATION.sa,
    ma: total * ALLOCATION.ma,
  };
}
