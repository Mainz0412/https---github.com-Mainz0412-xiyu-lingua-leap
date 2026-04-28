import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '@/lib/i18n/utils';

const WelcomeSection: React.FC = () => {
  const { t } = useTranslation();
  return (
    <section className='welcome-section max-w-4xl mx-auto text-center my-8'>
      <h2 className='text-3xl font-bold mb-2 text-foreground'>
        {t('welcome.title')}
      </h2>
      <p className='text-lg text-muted-foreground mb-8'>
        {t('welcome.subtitle')}
      </p>
      <div className='grid grid-cols-1 md:grid-cols-5 gap-6'>
        <Link
          to='/hundred-words'
          className='menu-option bg-xiyu-red text-white hover:bg-red-600 dark:hover:bg-red-700'
        >
          <div className='menu-option-icon'>🗣️</div>
          <div className='menu-option-text'>
            {t('welcome.hundredWords.title')}
          </div>
          <p className='text-sm mt-2 opacity-80'>
            {t('welcome.hundredWords.description')}
          </p>
        </Link>
        <Link
          to='#'
          className='menu-option bg-xiyu-gold text-white hover:bg-yellow-600 dark:hover:bg-yellow-700'
          style={{ animationDelay: '0.2s' }}
        >
          <div className='menu-option-icon'>📚</div>
          <div className='menu-option-text'>{t('welcome.culture.title')}</div>
          <p className='text-sm mt-2 opacity-80'>
            {t('welcome.culture.description')}
          </p>
        </Link>
        <Link
          to='#'
          className='menu-option bg-xiyu-jade text-white hover:bg-green-600 dark:hover:bg-green-700'
          style={{ animationDelay: '0.4s' }}
        >
          <div className='menu-option-icon'>🏞️</div>
          <div className='menu-option-text'>{t('welcome.scene.title')}</div>
          <p className='text-sm mt-2 opacity-80'>
            {t('welcome.scene.description')}
          </p>
        </Link>
        <Link
          to='/ai'
          className='menu-option bg-purple-500 text-white hover:bg-purple-600'
          style={{ animationDelay: '0.5s' }}
        >
          <div className='menu-option-icon'>🤖</div>
          <div className='menu-option-text'>{t('welcome.aiTeacher.title')}</div>
          <p className='text-sm mt-2 opacity-80'>
            {t('welcome.aiTeacher.description')}
          </p>
        </Link>
        <Link
          to='/listening'
          className='menu-option bg-blue-500 text-white hover:bg-blue-600'
          style={{ animationDelay: '0.7s' }}
        >
          <div className='menu-option-icon'>🎧</div>
          <div className='menu-option-text'>{t('welcome.listening.title')}</div>
          <p className='text-sm mt-2 opacity-80'>
            {t('welcome.listening.description')}
          </p>
        </Link>
      </div>
    </section>
  );
};

export default WelcomeSection;
