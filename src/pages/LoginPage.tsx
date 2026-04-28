import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { loginUser } from '@/api/user';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/auth.store';
import { useTranslation } from '@/lib/i18n/utils';

const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await loginUser(email, password);
      login(data.username, data.avatar, data.id, data.email);
      toast.success(t('auth.login.success'));
      navigate('/');
    } catch (err) {
      toast.error(t('auth.login.error'));
      console.error(err);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-slate-900 dark:to-slate-800 p-4'>
      <div className='w-full max-w-md space-y-6'>
        <div className='text-center'>
          <div className='flex items-center justify-center mb-4'>
            <img src='/xiyu.png' alt='logo' className='h-12 w-12' />
          </div>
          <h1 className='text-3xl font-bold text-slate-800 dark:text-slate-100'>
            {t('auth.appName')}
          </h1>
          <p className='text-slate-600 dark:text-slate-400 mt-2'>
            {t('auth.login.subtitle')}
          </p>
        </div>
        <Card className='shadow-xl border-0'>
          <CardHeader className='space-y-1'>
            <CardTitle className='text-2xl text-center'>
              {t('auth.login.title')}
            </CardTitle>
            <CardDescription className='text-center'>
              {t('auth.login.description')}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='email'>{t('auth.login.emailLabel')}</Label>
                <div className='relative'>
                  <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                  <Input
                    id='email'
                    type='email'
                    placeholder={t('auth.login.emailPlaceholder')}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className='pl-10'
                    required
                  />
                </div>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='password'>
                  {t('auth.login.passwordLabel')}
                </Label>
                <div className='relative'>
                  <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                  <Input
                    id='password'
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('auth.login.passwordPlaceholder')}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className='pl-10 pr-10'
                    required
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='absolute right-0 top-0 h-full px-3 hover:bg-transparent'
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className='h-4 w-4 text-muted-foreground' />
                    ) : (
                      <Eye className='h-4 w-4 text-muted-foreground' />
                    )}
                  </Button>
                </div>
              </div>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-2'>
                  <Checkbox
                    id='remember'
                    checked={rememberMe}
                    onCheckedChange={checked =>
                      setRememberMe(checked as boolean)
                    }
                  />
                  <Label htmlFor='remember' className='text-sm'>
                    {t('auth.login.rememberMe')}
                  </Label>
                </div>
                <Link
                  to='/forgot-password'
                  className='text-sm text-teal-600 hover:text-teal-700 dark:text-teal-400'
                >
                  {t('auth.login.forgotPassword')}
                </Link>
              </div>
            </CardContent>
            <CardFooter className='flex flex-col space-y-4'>
              <Button
                type='submit'
                className='w-full bg-teal-600 hover:bg-teal-700 text-white'
              >
                {t('auth.login.loginButton')}
              </Button>
              <div className='text-center text-sm'>
                {t('auth.login.noAccount')}{' '}
                <Link
                  to='/register'
                  className='text-teal-600 hover:text-teal-700 dark:text-teal-400 font-medium'
                >
                  {t('auth.login.registerLink')}
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
