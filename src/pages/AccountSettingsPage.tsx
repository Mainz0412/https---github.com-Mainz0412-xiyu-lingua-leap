import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout from '@/components/SiteLayout';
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
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Camera,
  Mail,
  User,
  Calendar,
  MapPin,
  Save,
  Trash2,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/utils';
import { getUserProfile, updateUserProfile } from '@/api/user';
import { useAuthStore } from '@/stores/auth.store';

const AccountSettingsPage: React.FC = () => {
  const { t } = useTranslation();
  const { userState } = useAuthStore();
  const [profileData, setProfileData] = useState({
    username: '西芋同学',
    email: 'xiyu.student@example.com',
    bio: '热爱中文学习的国际学生，正在准备HSK6级考试。',
    location: '北京, 中国',
    joinDate: '2024年1月',
    avatar: '',
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userState.id) return;
      try {
        const data = await getUserProfile(userState.id);
        setProfileData(prev => ({
          ...prev,
          username: data.username,
          email: data.email,
          avatar: data.avatar || '',
          joinDate: data.created_at
            ? new Date(data.created_at).toLocaleDateString()
            : prev.joinDate,
        }));
      } catch (err) {
        console.error('Failed to load profile', err);
      }
    };
    fetchProfile();
  }, [userState.id]);

  const handleSave = async () => {
    if (!userState.id) return;
    try {
      const data = await updateUserProfile(userState.id, {
        username: profileData.username,
        avatar: profileData.avatar,
      });
      setProfileData(prev => ({
        ...prev,
        username: data.username,
        email: data.email,
        avatar: data.avatar || '',
        joinDate: data.created_at
          ? new Date(data.created_at).toLocaleDateString()
          : prev.joinDate,
      }));
    } catch (err) {
      console.error('Failed to update profile', err);
    } finally {
      setIsEditing(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <SiteLayout>
      <div className='max-w-4xl mx-auto space-y-6'>
        <Button variant='ghost' asChild className='mb-4'>
          <Link to='/'>
            <ArrowLeft className='mr-2 h-4 w-4' />{' '}
            {t('settings.account.backToHome')}
          </Link>
        </Button>
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          <div className='lg:col-span-1'>
            <Card className='shadow-lg'>
              <CardHeader className='text-center'>
                <div className='relative mx-auto'>
                  <Avatar className='w-24 h-24 mx-auto'>
                    <AvatarImage
                      src={profileData.avatar || undefined}
                      alt={profileData.username}
                    />
                    <AvatarFallback className='text-2xl'>
                      {profileData.username.substring(0, 1)}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size='icon'
                    variant='secondary'
                    className='absolute -bottom-2 -right-2 rounded-full w-8 h-8'
                  >
                    <Camera className='h-4 w-4' />
                  </Button>
                </div>
                <CardTitle className='mt-4'>{profileData.username}</CardTitle>
                <CardDescription>{profileData.email}</CardDescription>
                <div className='flex justify-center mt-2'>
                  <Badge variant='secondary'>
                    {t('settings.account.verified')}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className='space-y-3 text-sm'>
                <div className='flex items-center gap-2'>
                  <MapPin className='h-4 w-4 text-muted-foreground' />
                  <span>{profileData.location}</span>
                </div>
                <div className='flex items-center gap-2'>
                  <Calendar className='h-4 w-4 text-muted-foreground' />
                  <span>
                    {t('settings.account.joinedOn')} {profileData.joinDate}
                  </span>
                </div>
              </CardContent>
            </Card>
            <Card className='shadow-lg mt-6'>
              <CardHeader>
                <CardTitle className='text-lg'>
                  {t('settings.account.learningStats')}
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='flex justify-between'>
                  <span className='text-sm text-muted-foreground'>
                    {t('settings.account.studyDays')}
                  </span>
                  <span className='font-semibold'>127天</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-sm text-muted-foreground'>
                    {t('settings.account.vocabulary')}
                  </span>
                  <span className='font-semibold'>2,340个</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-sm text-muted-foreground'>
                    {t('settings.account.listeningTime')}
                  </span>
                  <span className='font-semibold'>45小时</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-sm text-muted-foreground'>
                    {t('settings.account.communityPosts')}
                  </span>
                  <span className='font-semibold'>23篇</span>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className='lg:col-span-2 space-y-6'>
            <Card className='shadow-lg'>
              <CardHeader className='flex flex-row items-center justify-between'>
                <div>
                  <CardTitle>{t('settings.account.basicInfo')}</CardTitle>
                  <CardDescription>
                    {t('settings.account.basicInfoDescription')}
                  </CardDescription>
                </div>
                <Button
                  variant={isEditing ? 'default' : 'outline'}
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing
                    ? t('settings.account.cancelEdit')
                    : t('settings.account.editProfile')}
                </Button>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='username'>
                      {t('settings.account.usernameLabel')}
                    </Label>
                    <div className='relative'>
                      <User className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                      <Input
                        id='username'
                        value={profileData.username}
                        onChange={e =>
                          handleInputChange('username', e.target.value)
                        }
                        className='pl-10'
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='email'>
                      {t('settings.account.emailLabel')}
                    </Label>
                    <div className='relative'>
                      <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                      <Input
                        id='email'
                        type='email'
                        value={profileData.email}
                        onChange={e =>
                          handleInputChange('email', e.target.value)
                        }
                        className='pl-10'
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='location'>
                    {t('settings.account.locationLabel')}
                  </Label>
                  <div className='relative'>
                    <MapPin className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                    <Input
                      id='location'
                      value={profileData.location}
                      onChange={e =>
                        handleInputChange('location', e.target.value)
                      }
                      className='pl-10'
                      disabled={!isEditing}
                    />
                  </div>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='bio'>{t('settings.account.bioLabel')}</Label>
                  <Textarea
                    id='bio'
                    value={profileData.bio}
                    onChange={e => handleInputChange('bio', e.target.value)}
                    disabled={!isEditing}
                    rows={3}
                  />
                </div>
              </CardContent>
              {isEditing && (
                <CardFooter>
                  <Button
                    onClick={handleSave}
                    className='bg-teal-600 hover:bg-teal-700'
                  >
                    <Save className='mr-2 h-4 w-4' />{' '}
                    {t('settings.account.saveChanges')}
                  </Button>
                </CardFooter>
              )}
            </Card>
            <Card className='shadow-lg'>
              <CardHeader>
                <CardTitle>{t('settings.account.securitySettings')}</CardTitle>
                <CardDescription>
                  {t('settings.account.securityDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex items-center justify-between p-4 border rounded-lg'>
                  <div>
                    <h4 className='font-medium'>
                      {t('settings.account.password')}
                    </h4>
                    <p className='text-sm text-muted-foreground'>
                      {t('settings.account.passwordLastChanged')}
                    </p>
                  </div>
                  <Button variant='outline'>
                    {t('settings.account.changePassword')}
                  </Button>
                </div>
                <div className='flex items-center justify-between p-4 border rounded-lg'>
                  <div>
                    <h4 className='font-medium'>
                      {t('settings.account.twoFactorAuth')}
                    </h4>
                    <p className='text-sm text-muted-foreground'>
                      {t('settings.account.twoFactorDescription')}
                    </p>
                  </div>
                  <Button variant='outline'>
                    {t('settings.account.enable')}
                  </Button>
                </div>
                <div className='flex items-center justify-between p-4 border rounded-lg'>
                  <div>
                    <h4 className='font-medium'>
                      {t('settings.account.loginDevices')}
                    </h4>
                    <p className='text-sm text-muted-foreground'>
                      {t('settings.account.loginDevicesDescription')}
                    </p>
                  </div>
                  <Button variant='outline'>
                    {t('settings.account.viewDevices')}
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card className='shadow-lg border-red-200 dark:border-red-800'>
              <CardHeader>
                <CardTitle className='text-red-600 dark:text-red-400'>
                  {t('settings.account.dangerZone')}
                </CardTitle>
                <CardDescription>
                  {t('settings.account.dangerDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex items-center justify-between p-4 border border-red-200 dark:border-red-800 rounded-lg'>
                  <div>
                    <h4 className='font-medium text-red-600 dark:text-red-400'>
                      {t('settings.account.deleteAccount')}
                    </h4>
                    <p className='text-sm text-muted-foreground'>
                      {t('settings.account.deleteAccountDescription')}
                    </p>
                  </div>
                  <Button variant='destructive'>
                    <Trash2 className='mr-2 h-4 w-4' />{' '}
                    {t('settings.account.deleteAccountButton')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
};

export default AccountSettingsPage;
