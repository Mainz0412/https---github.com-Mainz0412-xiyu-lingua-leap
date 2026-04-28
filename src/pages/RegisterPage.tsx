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
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import { registerUser } from '@/api/user';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/auth.store';
import { useTranslation } from '@/lib/i18n/utils';

const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error(t('auth.register.error'));
      return;
    }
    try {
      const data = await registerUser(
        formData.username,
        formData.email,
        formData.password
      );
      login(data.username, data.avatar, data.id, data.email);
      toast.success(t('auth.register.success'));
      navigate('/');
    } catch (err) {
      toast.error(t('auth.register.error'));
      console.error(err);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
            {t('auth.register.subtitle')}
          </p>
        </div>
        <Card className='shadow-xl border-0'>
          <CardHeader className='space-y-1'>
            <CardTitle className='text-2xl text-center'>
              {t('auth.register.title')}
            </CardTitle>
            <CardDescription className='text-center'>
              {t('auth.register.description')}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='username'>
                  {t('auth.register.usernameLabel')}
                </Label>
                <div className='relative'>
                  <User className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                  <Input
                    id='username'
                    type='text'
                    placeholder={t('auth.register.usernamePlaceholder')}
                    value={formData.username}
                    onChange={e =>
                      handleInputChange('username', e.target.value)
                    }
                    className='pl-10'
                    required
                  />
                </div>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='email'>{t('auth.register.emailLabel')}</Label>
                <div className='relative'>
                  <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                  <Input
                    id='email'
                    type='email'
                    placeholder={t('auth.register.emailPlaceholder')}
                    value={formData.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                    className='pl-10'
                    required
                  />
                </div>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='password'>
                  {t('auth.register.passwordLabel')}
                </Label>
                <div className='relative'>
                  <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                  <Input
                    id='password'
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('auth.register.passwordPlaceholder')}
                    value={formData.password}
                    onChange={e =>
                      handleInputChange('password', e.target.value)
                    }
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
              <div className='space-y-2'>
                <Label htmlFor='confirmPassword'>
                  {t('auth.register.confirmPasswordLabel')}
                </Label>
                <div className='relative'>
                  <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                  <Input
                    id='confirmPassword'
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder={t('auth.register.confirmPasswordPlaceholder')}
                    value={formData.confirmPassword}
                    onChange={e =>
                      handleInputChange('confirmPassword', e.target.value)
                    }
                    className='pl-10 pr-10'
                    required
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='absolute right-0 top-0 h-full px-3 hover:bg-transparent'
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className='h-4 w-4 text-muted-foreground' />
                    ) : (
                      <Eye className='h-4 w-4 text-muted-foreground' />
                    )}
                  </Button>
                </div>
              </div>
              <div className='flex items-center space-x-2'>
                <Checkbox
                  id='terms'
                  checked={formData.agreeToTerms}
                  onCheckedChange={checked =>
                    handleInputChange('agreeToTerms', checked as boolean)
                  }
                />
                <Label htmlFor='terms' className='text-sm'>
                  {t('auth.register.agreeToTerms')}{' '}
                  <Link
                    to='/terms'
                    className='text-teal-600 hover:text-teal-700 dark:text-teal-400'
                  >
                    {t('auth.register.termsOfService')}
                  </Link>{' '}
                  {t('auth.register.and')}{' '}
                  <Link
                    to='/privacy'
                    className='text-teal-600 hover:text-teal-700 dark:text-teal-400'
                  >
                    {t('auth.register.privacyPolicy')}
                  </Link>
                </Label>
              </div>
            </CardContent>
            <CardFooter className='flex flex-col space-y-4'>
              <Button
                type='submit'
                className='w-full bg-teal-600 hover:bg-teal-700 text-white'
                disabled={!formData.agreeToTerms}
              >
                {t('auth.register.createAccountButton')}
              </Button>
              <div className='text-center text-sm'>
                {t('auth.register.hasAccount')}{' '}
                <Link
                  to='/login'
                  className='text-teal-600 hover:text-teal-700 dark:text-teal-400 font-medium'
                >
                  {t('auth.register.loginLink')}
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
