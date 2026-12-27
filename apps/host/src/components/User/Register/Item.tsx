import { useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import {
  CheckCircle,
  GithubLogo,
  GoogleLogo,
  InstagramLogo,
  WarningCircle,
} from '@phosphor-icons/react';

import AuthLayout from '@/components/User/AuthLayout';
import routes from '@/routes';
import { Pages } from '@/routes/types';
import { signup } from '@/utils/auth/api';

// The social buttons still only alert — out of scope here, real auth is now
// wired only for username/password via the wrapper-api auth worker.
function Register() {
  // carries Login's `from` back, so the round trip keeps the destination
  const { state } = useLocation();
  const [register, setRegister] = useState({ username: '', password: '', email: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegister({ ...register, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!register.username || !register.password || !register.email) {
      setError('Please fill in username, email and password.');
      setSuccess('');
      return;
    }

    setIsSubmitting(true);

    try {
      await signup(register);
      setError('');
      setSuccess('Account created — you can sign in now.');
      setRegister({ username: '', password: '', email: '' });
    } catch (err) {
      setSuccess('');
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProviderSignUp = (provider: string) => {
    // TODO: Implement provider sign up logic
    alert(`Sign up with ${provider} (not implemented)`);
  };

  const providers = [
    { name: 'Google', icon: GoogleLogo },
    { name: 'GitHub', icon: GithubLogo },
    { name: 'Instagram', icon: InstagramLogo },
  ];

  return (
    <AuthLayout
      title="Create an account"
      subtitle="One account for every module."
      footer={
        <>
          Already have an account?{' '}
          <Link component={RouterLink} to={routes[Pages.Login].path} state={{ from: state?.from }}>
            Sign in
          </Link>
          .
        </>
      }
    >
      <Box
        component="form"
        onSubmit={handleRegister}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <TextField
          id="register-username"
          name="username"
          label="Username"
          value={register.username}
          onChange={handleChange}
          autoComplete="username"
          fullWidth
        />
        <TextField
          id="register-email"
          name="email"
          type="email"
          label="Email"
          value={register.email}
          onChange={handleChange}
          autoComplete="email"
          fullWidth
        />
        <TextField
          id="register-password"
          name="password"
          type="password"
          label="Password"
          value={register.password}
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
        {success && (
          <Box
            role="status"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main' }}
          >
            <CheckCircle size={16} />
            <Typography variant="body2" sx={{ color: 'inherit' }}>
              {success}
            </Typography>
          </Box>
        )}

        <Button
          type="submit"
          color="primary"
          disabled={isSubmitting}
          fullWidth
          startIcon={isSubmitting ? <CircularProgress size={14} color="inherit" /> : undefined}
          sx={{ mt: 1, minHeight: 40 }}
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </Box>

      <Divider sx={{ my: 3 }}>
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          or
        </Typography>
      </Divider>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1 }}>
        {providers.map(({ name, icon: Icon }) => (
          <Button
            key={name}
            color="inherit"
            aria-label={`Sign up with ${name}`}
            startIcon={<Icon size={16} />}
            onClick={() => handleProviderSignUp(name)}
            sx={{ minWidth: 0, '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 } } }}
          >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              {name}
            </Box>
          </Button>
        ))}
      </Box>
    </AuthLayout>
  );
}

export default Register;
