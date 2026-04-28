import React from 'react';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import AppInitializer from './components/AppInitializer';

// 直接导入所有页面组件，避免代码分割导致的页面闪烁
import HomePage from './pages/HomePage';
import DictionaryPage from './pages/DictionaryPage';
import HundredWordsPage from './pages/HundredWordsPage';
import CommunityPage from './pages/CommunityPage';
import CommunityPostPage from './pages/CommunityPostPage';
import DailyListeningPage from './pages/DailyListeningPage';
import ListeningContentPage from './pages/ListeningContentPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PreferencesPage from './pages/PreferencesPage';
import AccountSettingsPage from './pages/AccountSettingsPage';
import AIChatPage from './pages/AIChatPage';
import GamesPage from './pages/GamesPage';
import AudioCollectionPage from './pages/AudioCollectionPage';
import NotFound from './pages/NotFound';

// 迁移后的新游戏页面
import LanguageShowdownLobbyPage from './pages/language-showdown/LobbyPage';
import LanguageShowdownPlayPage from './pages/language-showdown/PlayPage';
import LanguageShowdownResultsPage from './pages/language-showdown/ResultsPage';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeProvider
        attribute='class'
        defaultTheme='system'
        enableSystem
        themes={['light', 'dark', 'system']}
      >
        <AppInitializer>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path='/' element={<HomePage />} />
              <Route path='/dictionary' element={<DictionaryPage />} />
              <Route path='/hundred-words' element={<HundredWordsPage />} />
              <Route path='/community' element={<CommunityPage />} />
              <Route path='/community/:id' element={<CommunityPostPage />} />
              <Route path='/listening' element={<DailyListeningPage />} />
              <Route path='/listening/:id' element={<ListeningContentPage />} />
              <Route
                path='/listening/:type/:id'
                element={<ListeningContentPage />}
              />
              <Route path='/login' element={<LoginPage />} />
              <Route path='/register' element={<RegisterPage />} />
              <Route
                path='/settings/preferences'
                element={<PreferencesPage />}
              />
              <Route
                path='/settings/account'
                element={<AccountSettingsPage />}
              />

              {/* Migrated and Simplified Language Showdown Duel Game Routes */}
              <Route
                path='/games/duel'
                element={<LanguageShowdownLobbyPage />}
              />
              <Route
                path='/games/duel/play/:gameId'
                element={<LanguageShowdownPlayPage />}
              />
              <Route
                path='/games/duel/results/:gameId'
                element={<LanguageShowdownResultsPage />}
              />

              <Route path='/ai' element={<AIChatPage />} />
              <Route path='/games' element={<GamesPage />} />
              <Route path='/audio-collection' element={<AudioCollectionPage />} />
              <Route path='*' element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AppInitializer>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
