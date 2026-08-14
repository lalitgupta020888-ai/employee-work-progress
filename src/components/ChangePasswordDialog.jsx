import { useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { changePassword } from '../utils/auth';
import Modal from './ui/Modal';
import FormField from './ui/FormField';
import Alert from './ui/Alert';
import { LockIcon, ShieldIcon } from './ui/Icons';

const schema = Yup.object().shape({
  currentPassword: Yup.string().required('Enter your current password'),
  newPassword: Yup.string()
    .required('Enter a new password')
    .min(6, 'Password must be at least 6 characters'),
  confirmPassword: Yup.string()
    .required('Please confirm the new password')
    .oneOf([Yup.ref('newPassword')], 'Passwords must match')
});

/** Self-service password change for the signed-in account. */
const ChangePasswordDialog = ({ open, onClose, user }) => {
  const [message, setMessage] = useState({ type: '', text: '' });

  const close = () => {
    setMessage({ type: '', text: '' });
    onClose();
  };

  const handleSubmit = (values, { setSubmitting, resetForm }) => {
    const result = changePassword(user.userId, values.currentPassword, values.newPassword);
    setMessage({ type: result.success ? 'success' : 'error', text: result.message });

    if (result.success) {
      resetForm();
      setTimeout(close, 1600);
    }
    setSubmitting(false);
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Change password"
      description="Choose a new password for your account."
      icon={ShieldIcon}
    >
      <Alert message={message} className="mb-5" />

      <Formik
        initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
        validationSchema={schema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5">
            <FormField
              name="currentPassword"
              label="Current password"
              type="password"
              icon={LockIcon}
              placeholder="Enter current password"
              autoComplete="current-password"
              required
            />
            <FormField
              name="newPassword"
              label="New password"
              type="password"
              icon={LockIcon}
              placeholder="Min. 6 characters"
              autoComplete="new-password"
              required
            />
            <FormField
              name="confirmPassword"
              label="Confirm new password"
              type="password"
              icon={LockIcon}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              required
            />

            <div className="flex gap-3 border-t border-ink-100 pt-5">
              <button type="button" onClick={close} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
                {isSubmitting ? 'Updating…' : 'Update password'}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default ChangePasswordDialog;
