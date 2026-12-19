import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function AuthForm({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const isLogin = mode === 'login';
  const [form, setForm] = useState({ username: '', email: '', first_name: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await (isLogin ? login(form.username, form.password) : register(form));
      navigate(state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page narrow">
      <h1>{isLogin ? 'Log in' : 'Create your account'}</h1>
      {state?.from && <p className="notice">Log in to continue.</p>}
      <form onSubmit={submit} className="form">
        {!isLogin && <label>Your name<input value={form.first_name} onChange={set('first_name')} autoComplete="name" /></label>}
        <label>Username<input required value={form.username} onChange={set('username')} autoComplete="username" /></label>
        {!isLogin && <label>Email<input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>}
        <label>Password{!isLogin && <span className="muted"> (at least 6 characters)</span>}
          <input required type="password" minLength={isLogin ? undefined : 6} value={form.password} onChange={set('password')}
            autoComplete={isLogin ? 'current-password' : 'new-password'} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'One moment…' : isLogin ? 'Log in' : 'Sign up'}</button>
      </form>
      <p className="muted">
        {isLogin ? <>New here? <Link to="/register" state={state}>Create an account</Link>. Demo login: demo / demo12345</>
          : <>Already registered? <Link to="/login" state={state}>Log in</Link></>}
      </p>
    </main>
  );
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
