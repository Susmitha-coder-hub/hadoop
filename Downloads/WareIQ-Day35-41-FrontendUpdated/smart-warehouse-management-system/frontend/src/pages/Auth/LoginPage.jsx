import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';
import { showToast } from '../../utils/toast';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { APP_NAME } from '../../utils/constants';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast.error('Please fill in all fields');
      return;
    }

    try {
      const result = await login({ email, password });
      if (result.error) {
        showToast.error(result.error || 'Login failed');
      } else {
        showToast.success(`Welcome back to ${APP_NAME}!`);
        navigate('/dashboard');
      }
    } catch (err) {
      showToast.error(`Something went wrong during login to ${APP_NAME}`);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Email Address"
          type="email"
          placeholder="admin@wareiq.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={Mail}
          required
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={Lock}
          required
        />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-text-secondary cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
            <span>Remember me</span>
          </label>
          <a href="#" className="text-primary font-semibold hover:underline">Forgot password?</a>
        </div>
        <Button
          type="submit"
          className="w-full"
          isLoading={loading}
        >
          <LogIn size={20} />
          Sign In to {APP_NAME}
        </Button>

      </form>

      <p className="mt-8 text-center text-sm text-text-secondary">
        Don't have an account?{' '}
        <Link to="/register" className="text-primary font-bold hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
};

export default LoginPage;
