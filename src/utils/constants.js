import constants from '../../shared/constants.json';

export const {
  ROLES,
  ROLE_LABELS,
  DEPARTMENTS,
  INDUSTRIES,
  COMPANY_SIZES,
  TASK_OPTIONS
} = constants;

export const homePathForRole = (role) =>
  role === ROLES.ADMIN ? '/admin' : role === ROLES.MANAGER ? '/manager' : '/employee';
