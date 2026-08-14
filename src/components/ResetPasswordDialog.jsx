import { useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { resetPassword } from '../utils/auth';
import Modal from './ui/Modal';
import FormField from './ui/FormField';
import Alert from './ui/Alert';
import { LockIcon, KeyIcon } from './ui/Icons';

const schema = Yup.object().shape({
  newPassword: Yup.string()
    .required('Enter a new password')
    .min(6, 'Password must be at least 6 characters'),
  confirmPassword: Yup.string()
    .required('Please confirm the new password')
    .oneOf([Yup.ref('newPassword')], 'Passwords must match')
});

/**
 * Administrative password reset. An admin may reset any manager or employee in
 * their organisation; a manager may reset only their own direct reports.
 */
const ResetPasswordDialog = ({ open, onClose, actor, target }) => {
  const [message, setMessage] = useState({ type: '', text: '' });

  const close = () => {
    setMessage({ type: '', text: '' });
    onClose();
  };

  const handleSubmit = (values, { setSubmitting, resetForm }) => {
    const result = resetPassword(actor, target.id, values.newPassword);
    setMessage({ type: result.success ? 'success' : 'error', text: result.message });

    if (result.success) {
      resetForm();
      setTimeout(close, 1600);
    }
    setSubmitting(false);
  };

  if (!target) return null;

  return (
    <Modal
      open={open}
      onClose={close}
      title="Reset password"
      description={`Set a new password for ${target.name} (@${target.username}).`}
      icon={KeyIcon}
    >
      <Alert message={message} className="mb-5" />

      <div className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-inset ring-amber-200/80">
        Share the new password with {target.name.split(' ')[0]} directly — they can change it
        themselves after signing in.
      </div>

      <Formik
        initialValues={{ newPassword: '', confirmPassword: '' }}
        validationSchema={schema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5">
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
                {isSubmitting ? 'Resetting…' : 'Reset password'}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default ResetPasswordDialog;
