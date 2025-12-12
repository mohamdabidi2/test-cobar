# Salary Expenses Migration Guide

## What Changed?

Added monthly salary tracking for all staff members (teachers, finance, administration, director) as fixed monthly expenses in the finance system.

## Database Changes

### 1. Added `salary` field to Teacher model
- Field: `salary Float?` (optional monthly salary amount)
- This allows tracking teacher salaries alongside staff salaries

## Migration Steps

### Step 1: Run Prisma Migration
```bash
npx prisma migrate dev --name add_teacher_salary
```

### Step 2: Update Teacher Salaries (Optional)
You can update teacher salaries through the UI or directly in the database:

```sql
-- Example: Set salary for a specific teacher
UPDATE "Teacher" SET salary = 1500.00 WHERE id = 'teacher_id_here';

-- Example: Set default salary for all teachers
UPDATE "Teacher" SET salary = 1200.00 WHERE salary IS NULL;
```

### Step 3: Verify Staff Salaries
Make sure your StaffUser records have salary values set:

```sql
-- Check staff salaries
SELECT name, surname, role, salary FROM "StaffUser";

-- Update if needed
UPDATE "StaffUser" SET salary = 2000.00 WHERE role = 'DIRECTEUR';
UPDATE "StaffUser" SET salary = 1500.00 WHERE role = 'FINANCE';
UPDATE "StaffUser" SET salary = 1300.00 WHERE role = 'ADMINISTRATION';
```

## How It Works

### Finance Chart
The `FinanceChartContainer` now:
1. Fetches all teacher salaries
2. Fetches all staff user salaries (finance, administration, director, etc.)
3. Calculates total monthly salary expenses
4. Adds this as a **fixed monthly charge** to the expense column
5. Shows the total salary amount in the chart subtitle

### Monthly Calculation
```
Total Monthly Expenses = Variable Expenses + Total Salaries

Where:
- Variable Expenses = Approved expenses from the Expense table
- Total Salaries = Sum of all teacher salaries + Sum of all staff salaries
```

## Example

If you have:
- 10 teachers @ 1200 TND/month each = 12,000 TND
- 1 director @ 2000 TND/month = 2,000 TND
- 1 finance @ 1500 TND/month = 1,500 TND
- 2 administration @ 1300 TND/month each = 2,600 TND

**Total Fixed Monthly Salaries = 18,100 TND**

This amount will be automatically added to expenses every month in the finance chart.

## Benefits

✅ Automatic salary expense tracking
✅ Accurate monthly financial reports
✅ No manual entry needed each month
✅ Clear visibility of fixed vs variable costs
✅ Better budget planning

## Next Steps

After migration, you can:
1. Set salaries for all teachers in the Teachers list page
2. Verify staff salaries in the Staff management page
3. View updated finance charts with salary expenses included
4. Generate accurate financial reports
