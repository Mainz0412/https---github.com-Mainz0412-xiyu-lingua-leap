import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bot,
  BookOpen,
  Gamepad2,
  Headphones,
  Home,
  Languages,
  Mic,
  Menu,
  Settings,
  Sparkles,
  Users,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { useThemeStore } from '@/stores/theme.store';
import { useTranslation } from '@/lib/i18n/utils';

interface SiteLayoutProps {
  children: React.ReactNode;
  rightSidebar?: React.ReactNode;
}

const SiteLayout: React.FC<SiteLayoutProps> = ({ children, rightSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userState, logout } = useAuthStore();
  const { setLanguage, themePreferences } = useThemeStore();
  const { t } = useTranslation();

  const navItems = [
    { label: t('nav.home'), path: '/', icon: Home },
    { label: t('nav.dictionary'), path: '/dictionary', icon: BookOpen },
    { label: t('nav.hundredWords'), path: '/hundred-words', icon: Sparkles },
    { label: t('nav.community'), path: '/community', icon: Users },
    { label: t('nav.aiTeacher'), path: '/ai', icon: Bot },
    { label: t('nav.listening'), path: '/listening', icon: Headphones },
    { label: t('nav.games'), path: '/games', icon: Gamepad2 },
    { label: t('nav.audioCollection'), path: '/audio-collection', icon: Mic },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className='grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]'>
      <aside className='hidden border-r bg-slate-100/80 dark:bg-slate-800/80 md:block sticky top-0 h-screen'>
        <div className='flex h-full flex-col gap-2'>
          <div className='flex h-16 items-center border-b border-slate-200 dark:border-slate-700 px-4 lg:h-[60px] lg:px-6'>
            <Link
              to='/'
              className='flex items-center gap-2 font-semibold text-primary'
            >
              <img src='/xiyu.png' alt='logo' className='h-8 w-8' />
              <span className='text-lg text-slate-800 dark:text-slate-100'>
                {t('app.name')}
              </span>
            </Link>
          </div>
          <ScrollArea className='flex-1 py-2'>
            <nav className='grid items-start px-2 text-sm font-medium lg:px-4 gap-1'>
              {navItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-600 dark:text-slate-300 transition-all hover:text-teal-700 hover:bg-teal-100/50 dark:hover:text-teal-300 dark:hover:bg-teal-700/20',
                    location.pathname === item.path &&
                      'bg-teal-100 dark:bg-teal-700/30 text-teal-700 dark:text-teal-200 font-medium'
                  )}
                >
                  <item.icon
                    className={cn(
                      'h-4 w-4',
                      location.pathname === item.path &&
                        'text-teal-600 dark:text-teal-300'
                    )}
                  />
                  {item.label}
                </Link>
              ))}
            </nav>
          </ScrollArea>
          <div className='mt-auto p-4 border-t border-slate-200 dark:border-slate-700'>
            <Button variant='outline' className='w-full' asChild>
              <Link to='/settings/preferences'>
                <Settings className='mr-2 h-4 w-4' /> {t('nav.settings')}
              </Link>
            </Button>
          </div>
        </div>
      </aside>
      <div className='flex flex-col min-h-screen'>
        <header className='flex h-14 items-center gap-4 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30 backdrop-blur-sm bg-opacity-80'>
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant='outline'
                size='icon'
                className='shrink-0 md:hidden'
              >
                <Menu className='h-5 w-5' />
                <span className='sr-only'>Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side='left'
              className='flex flex-col bg-slate-100 dark:bg-slate-800'
            >
              <nav className='grid gap-2 text-lg font-medium'>
                <Link
                  to='/'
                  className='flex items-center gap-2 text-lg font-semibold mb-4'
                >
                  <Home className='h-6 w-6 text-teal-600 dark:text-teal-400' />
                  <span className='text-slate-800 dark:text-slate-100'>
                    {t('app.name')}
                  </span>
                </Link>
                {navItems.map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-muted',
                      location.pathname === item.path &&
                        'bg-teal-100 dark:bg-teal-700/30 text-teal-700 dark:text-teal-200'
                    )}
                  >
                    <item.icon className='h-5 w-5' />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          <div className='w-full flex-1'>
            <form>
              <div className='relative'>
                <Input
                  type='search'
                  placeholder={t('nav.searchPlaceholder')}
                  className='w-full appearance-none bg-slate-100 dark:bg-slate-700 pl-4 shadow-none md:w-2/3 lg:w-1/2 rounded-full h-9'
                />
              </div>
            </form>
          </div>
          <Button
            asChild
            variant='ghost'
            size='icon'
            className='text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400'
          >
            <Link to='/ai'>
              <Bot className='h-5 w-5' />
              <span className='sr-only'>{t('nav.aiTeacher')}</span>
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='ghost'
                className='flex items-center gap-1 px-2 text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400'
              >
                <Languages className='h-5 w-5' />
                <span>{themePreferences.language === 'zh' ? '中' : 'En'}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={() => setLanguage('zh')}>
                简体中文
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('en')}>
                English
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='ghost'
                size='icon'
                className='rounded-full w-10 h-10'
              >
                <Avatar className='h-8 w-8'>
                  <AvatarImage
                    src={userState.avatar || undefined}
                    alt={userState.username || 'User'}
                  />
                  <AvatarFallback>
                    {userState.username
                      ? userState.username.charAt(0).toUpperCase()
                      : '西'}
                  </AvatarFallback>
                </Avatar>
                <span className='sr-only'>Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-56'>
              {userState.isLoggedIn ? (
                <>
                  <div className='px-2 py-1.5 text-sm font-medium'>
                    {userState.username}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to='/settings/account'>
                      <Settings className='mr-2 h-4 w-4' />{' '}
                      {t('nav.accountSettings')}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className='mr-2 h-4 w-4' /> {t('nav.logout')}
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem asChild>
                    <Link to='/login'>{t('nav.login')}</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to='/register'>{t('nav.register')}</Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeToggle />
        </header>
        <div className='flex flex-1'>
          <main className='flex-1 p-4 lg:p-8 overflow-auto'>{children}</main>
          {rightSidebar && (
            <aside className='hidden w-64 lg:block'>{rightSidebar}</aside>
          )}
        </div>
      </div>
    </div>
  );
};

export default SiteLayout;
