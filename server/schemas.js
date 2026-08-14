const { z } = require('zod');
const { DEPARTMENTS, INDUSTRIES, COMPANY_SIZES } = require('../shared/constants.json');

const trimmed = (max = 120) => z.string().trim().max(max, `Must be at most ${max} characters`);

const name = trimmed(120).min(2, 'Enter a full name');

const username = trimmed(40)
  .min(3, 'Username must be at least 3 characters')
  .regex(/^[a-zA-Z0-9._-]+$/, 'Username may only contain letters, numbers, dots, dashes and underscores');

const password = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .max(200, 'Password is too long');

const optionalEmail = z
  .union([z.string().trim().email('Enter a valid email address'), z.literal('')])
  .default('');

const department = z.enum(DEPARTMENTS, { message: 'Select a valid department' });

const registerOrganizationSchema = z.object({
  organizationName: trimmed(140).min(2, 'Enter your organisation name'),
  industry: z.enum(INDUSTRIES, { message: 'Select a valid industry' }),
  size: z.enum(COMPANY_SIZES, { message: 'Select a valid company size' }),
  website: trimmed(140).default(''),
  location: trimmed(140).default(''),
  adminName: name,
  email: z.string().trim().email('Enter a valid email address'),
  username,
  password
});

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(40),
  password: z.string().min(1, 'Password is required').max(200)
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password').max(200),
  newPassword: password
});

const resetPasswordSchema = z.object({
  newPassword: password
});

const createManagerSchema = z.object({
  name,
  username,
  email: optionalEmail,
  department,
  password
});

const createEmployeeSchema = createManagerSchema.extend({
  employeeId: trimmed(40).min(1, 'Employee ID is required')
});

const createSubmissionSchema = z.object({
  department,
  workDescription: z
    .string()
    .trim()
    .min(1, 'Work description is required')
    .max(5000, 'Work description is too long'),
  tasksCompleted: z
    .array(trimmed(80).min(1))
    .min(1, 'Select at least one completed task')
    .max(50, 'Too many tasks selected'),
  additionalNotes: z.string().trim().max(5000, 'Additional notes are too long').default('')
});

module.exports = {
  changePasswordSchema,
  createEmployeeSchema,
  createManagerSchema,
  createSubmissionSchema,
  loginSchema,
  registerOrganizationSchema,
  resetPasswordSchema
};
