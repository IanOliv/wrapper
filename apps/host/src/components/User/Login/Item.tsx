import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { Info, WarningCircle } from '@phosphor-icons/react';

import AuthLayout from '@/components/User/AuthLayout';
import routes from '@/routes';
import { Pages } from '@/routes/types';
import { useWrapperSessionState } from '@/store/session';
import { login } from '@/utils/auth/api';

// `state.from` comes from history, which any page can write: only a same-app
// path is honoured, never "//host", a scheme, or the auth screens themselves.
function safeFrom(from: unknown): string {
  const auth = [routes[Pages.Login].path, routes[Pages.Register].path];
  if (
    typeof from !== 'string' ||
    !from.startsWith('/') ||
    from.startsWith('//') ||
    // browsers read "\" as "/" and strip tabs/newlines: "/\evil" would become "//evil"
    /[\\\s]/.test(from) ||
    auth.some((path) => from.toLowerCase().startsWith(path.toLowerCase()))
  )
    return routes[Pages.Card].path;
  return from;
}

// The most ordinary screen. Layout (split on desktop, one column on a phone)
// lives in AuthLayout, shared with Register.
function Item() {
  const [wrapperSession, { addSession }] = useWrapperSessionState();
  const navigate = useNavigate();
  const { state } = useLocation();
  const notice: unknown = state?.notice;

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Navigating during render is a side effect; it belongs in an effect.
  useEffect(() => {
    if (wrapperSession.token) navigate(safeFrom(state?.from), { replace: true });
  }, [wrapperSession.token, navigate, state]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!loginForm.username || !loginForm.password) {
      setError('Please enter both username and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await login(loginForm.username, loginForm.password);
      addSession({
        token: response.token,
        refreshToken: response.refresh_token,
        expiresAt: Date.now() + response.expires_in * 1000,
        user: response.user,
        permissions: response.permissions,
        profiles: response.profiles,
      });
      setError('');
    } catch {
      setError('Invalid username or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Welcome back."
      // Register is a text link below, not a peer button.
      footer={
        <>
          No account yet?{' '}
          <Link
            component={RouterLink}
            to={routes[Pages.Register].path}
            state={{ from: state?.from }}
          >
            Create one
          </Link>
          .
        </>
      }
    >
      <Box
        component="form"
        onSubmit={handleLogin}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        {typeof notice === 'string' && (
          <Box
            role="status"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main' }}
          >
            <Info size={16} />
            <Typography variant="body2" sx={{ color: 'inherit' }}>
              {notice}
            </Typography>
          </Box>
        )}

        <TextField
          id="username"
          name="username"
          label="Username"
          value={loginForm.username}
          onChange={handleChange}
          autoComplete="username"
          fullWidth
        />
        <TextField
          id="password"
          name="password"
          type="password"
          label="Password"
          value={loginForm.password}
          onChange={handleChange}
          autoComplete="current-password"
          fullWidth
        />

        {/* semantic color as a text color and a mark, never a filled bar */}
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

        {/* accent outline (theme default); spin only while the request is in flight */}
        <Button
          type="submit"
          color="primary"
          disabled={isSubmitting}
          fullWidth
          startIcon={isSubmitting ? <CircularProgress size={14} color="inherit" /> : undefined}
          sx={{ mt: 1, minHeight: 40 }}
        >
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>

        {/* No reset flow exists yet; say so instead of letting ⌘K promise one. */}
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Forgot your password? There is no automatic recovery yet.
        </Typography>
      </Box>
    </AuthLayout>
  );
}

export default Item;
