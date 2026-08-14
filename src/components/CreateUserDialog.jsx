import { useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { api } from '../utils/api';
import { DEPARTMENTS, ROLES } from '../utils/constants';
import Modal from './ui/Modal';
import FormField from './ui/FormField';
import Alert from './ui/Alert';
import { Spinner } from './ui/Loading';
import { UserIcon, IdIcon, MailIcon, LockIcon, UserPlusIcon } from './ui/Icons';

const buildSchema = (role) =>
  Yup.object().shape({
    name: Yup.string().required('Full name is required').min(2, 'Enter a full name'),
    username: Yup.string()
      .required('Username is required')
      .min(3, 'Username must be at least 3 characters')
      .matches(
        /^[a-zA-Z0-9._-]+$/,
        'Only letters, numbers, dots, dashes and underscores are allowed'
      ),
    email: Yup.string().email('Enter a valid email address'),
    employeeId:
      role === ROLES.EMPLOYEE ? Yup.string().required('Employee ID is required') : Yup.string(),
    department: Yup.string().required('Department is required'),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters'),
    confirmPassword: Yup.string()
      .required('Please confirm the password')
      .oneOf([Yup.ref('password')], 'Passwords must match')
  });

/**
 * Provisioning form used by both links of the chain:
 * admin → manager, and manager → employee.
 */
const CreateUserDialog = ({ open, onClose, role, onCreated }) => {
  const [message, setMessage] = useState({ type: '', text: '' });
  const isEmployee = role === ROLES.EMPLOYEE;

  const close = () => {
    setMessage({ type: '', text: '' });
    onClose();
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    setMessage({ type: '', text: '' });

    const payload = {
      name: values.name,
      username: values.username,
      email: values.email,
      department: values.department,
      password: values.password,
      ...(isEmployee ? { employeeId: values.employeeId } : {})
    };

    try {
      const result = isEmployee
        ? await api.createEmployee(payload)
        : await api.createManager(payload);

      setMessage({ type: 'success', text: result.message });
      resetForm();
      onCreated?.();
      setTimeout(close, 1600);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={isEmployee ? 'Add an employee' : 'Add a manager'}
      description={
        isEmployee
          ? 'The employee will report to you and log work against your team.'
          : 'Managers can create and review their own team members.'
      }
      icon={UserPlusIcon}
    >
      <Alert message={message} className="mb-5" />

      <Formik
        initialValues={{
          name: '',
          username: '',
          email: '',
          employeeId: '',
          department: '',
          password: '',
          confirmPassword: ''
        }}
        validationSchema={buildSchema(role)}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5">
            <FormField
              name="name"
              label="Full name"
              icon={UserIcon}
              placeholder="Enter full name"
              required
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                name="username"
                label="Username"
                icon={UserIcon}
                placeholder="Sign-in username"
                autoComplete="off"
                required
              />
              <FormField
                name="email"
                label="Email"
                hint="optional"
                type="email"
                icon={MailIcon}
                placeholder="name@company.com"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {isEmployee && (
                <FormField
                  name="employeeId"
                  label="Employee ID"
                  icon={IdIcon}
                  placeholder="e.g. EMP-1042"
                  required
                />
              )}
              <FormField
                name="department"
                label="Department"
                as="select"
                required
                className={isEmployee ? '' : 'sm:col-span-2'}
              >
                <option value="">Select department</option>
                {DEPARTMENTS.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </FormField>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                name="password"
                label="Password"
                type="password"
                icon={LockIcon}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
                required
              />
              <FormField
                name="confirmPassword"
                label="Confirm password"
                type="password"
                icon={LockIcon}
                placeholder="Re-enter password"
                autoComplete="new-password"
                required
              />
            </div>

            <p className="rounded-xl bg-ink-50 px-4 py-3 text-xs leading-relaxed text-ink-500 ring-1 ring-inset ring-ink-900/[0.05]">
              Share these credentials with the {isEmployee ? 'employee' : 'manager'} — they can
              change the password from their own account menu after signing in.
            </p>

            <div className="flex gap-3 border-t border-ink-100 pt-5">
              <button type="button" onClick={close} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
                {isSubmitting && <Spinner className="h-4 w-4" />}
                {isSubmitting ? 'Creating…' : isEmployee ? 'Add employee' : 'Add manager'}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default CreateUserDialog;
