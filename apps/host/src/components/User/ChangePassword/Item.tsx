import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import { UserCircle, WarningCircle } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

import routes from '@/routes';
import { Pages } from '@/routes/types';
import { useWrapperSessionState } from '@/store/session';
import { ApiError, changePassword } from '@/utils/auth/api';

const MIN_LENGTH = 8;

const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

// Local checks mirror the API rules so the common mistakes never hit the network.
function validate({ currentPassword, newPassword, confirmPassword }: typeof emptyForm) {
  if (!currentPassword || !newPassword || !confirmPassword) return 'Fill in all three fields.';
  if (newPassword.length < MIN_LENGTH)
    return `New password must be at least ${MIN_LENGTH} characters.`;
  if (newPassword === currentPassword) return 'New password must differ from the current one.';
  if (newPassword !== confirmPassword) return 'The new passwords do not match.';
  return '';
}

function Item() {
  const [session, { clearSession }] = useWrapperSessionState();
  const navigate = useNavigate();
  const { motion: m } = useTheme().shell;

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toProfile = () => navigate(routes[Pages.Profile].path);

  if (!session.token) {
    return (
      <Box sx={{ maxWidth: 360, mx: 'auto', py: { xs: 2, md: 6 }, textAlign: 'center' }}>
        <UserCircle size={40} />
        <Typography sx={{ fontSize: 20, fontWeight: 600, mt: 2 }}>
          You&apos;re not signed in.
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
          Sign in to change your password.
        </Typography>
        <Button
          color="primary"
          fullWidth
          sx={{ mt: 3 }}
          onClick={() =>
            navigate(routes[Pages.Login].path, {
              state: { from: routes[Pages.ChangePassword].path },
            })
          }
        >
          Sign in
        </Button>
      </Box>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const problem = validate(form);
    if (problem) {
      setError(problem);
      return;
    }

    setIsSubmitting(true);
    try {
      await changePassword(session.token, {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      // The old token must not outlive the old password: sign in again with the new one.
      clearSession();
      navigate(routes[Pages.Login].path, {
        replace: true,
        state: { notice: 'Password changed. Sign in again with the new one.' },
      });
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      // shortcut: the API answers 401 for both a wrong current password and a dead
      // token; only a token past expiresAt is treated as signed out. Upgrade when the
      // API returns a distinct code for an expired session.
      if (status === 401 && session.expiresAt && session.expiresAt <= Date.now()) clearSession();
      else if (status === 401) setError('Current password is incorrect, or your session expired.');
      else if (status === 400)
        setError('The server rejected the new password. Check the rules and try again.');
      else setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      component={motion.div}
      // position only: the DS never fades route content in
      initial={{ y: m.rise }}
      animate={{ y: 0 }}
      transition={{ duration: m.duration.enter / 1000, ease: [0, 0, 0.2, 1] }}
      sx={{ maxWidth: 420, mx: 'auto', py: { xs: 2, md: 6 } }}
    >
      <Typography variant="h2" component="h1">
        Change password
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
        Use at least {MIN_LENGTH} characters, different from your current password.
      </Typography>

      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}
      >
        <TextField
          id="currentPassword"
          name="currentPassword"
          type="password"
          label="Current password"
          value={form.currentPassword}
          onChange={handleChange}
          autoComplete="current-password"
          autoFocus
          fullWidth
        />
        <TextField
          id="newPassword"
          name="newPassword"
          type="password"
          label="New password"
          value={form.newPassword}
          onChange={handleChange}
          autoComplete="new-password"
          fullWidth
        />
        <TextField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm new password"
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
          fullWidth
        />

        {error && (
          <Box
            role="alert"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'error.main' }}
          >
            <WarningCircle size={16} />
            <Typography variant="body2" sx={{ color: 'inherit' }}>
              {error}
            </Typography>
          </Box>
        )}

        <Button
          type="submit"
          color="primary"
          disabled={isSubmitting}
          fullWidth
          startIcon={isSubmitting ? <CircularProgress size={14} color="inherit" /> : undefined}
          sx={{ mt: 1 }}
        >
          {isSubmitting ? 'Updating…' : 'Update password'}
        </Button>
        <Button color="inherit" onClick={toProfile} disabled={isSubmitting} fullWidth>
          Cancel
        </Button>
      </Box>
    </Box>
  );
}

export default Item;
