import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { useDigitalHumanStore } from '../stores/digitalHuman.store';
import { ProficiencyLevel } from '../types';
import { useTranslation } from '@/lib/i18n/utils';

interface LevelSelectorProps {
  onLevelSelect: (level: ProficiencyLevel) => void;
  currentLevel?: ProficiencyLevel; // Added currentLevel prop
}

const LevelSelector: React.FC<LevelSelectorProps> = ({
  onLevelSelect,
  currentLevel,
}) => {
  const { t } = useTranslation();
  const { proficiencyLevel: globalProficiencyLevel } = useAppState();
  const { setDigitalHumanMessage } = useDigitalHumanStore();
  const activeLevel = currentLevel || globalProficiencyLevel; // Use prop if available, else global

  const levels: { id: ProficiencyLevel; name: string; color: string }[] = [
    {
      id: 'beginner',
      name: t('listening.level.beginner'),
      color:
        'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
    },
    {
      id: 'hsk1-2',
      name: t('listening.level.hsk1-2'),
      color:
        'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
    },
    {
      id: 'hsk3-4',
      name: t('listening.level.hsk3-4'),
      color:
        'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
    },
    {
      id: 'hsk5-6',
      name: t('listening.level.hsk5-6'),
      color:
        'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
    },
    {
      id: 'advanced',
      name: t('listening.level.advanced'),
      color:
        'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
    },
  ];

  const handleLevelClick = (level: ProficiencyLevel) => {
    onLevelSelect(level);

    // Update digital human message based on the selected level
    let message = t('listening.level.messages.general');
    if (level === 'beginner') {
      message = t('listening.level.messages.beginnerEncouragement');
    } else if (level === 'advanced') {
      message = t('listening.level.messages.advancedEncouragement');
    }

    setDigitalHumanMessage(message);
  };

  return (
    <div className='level-selector bg-card rounded-lg p-6 shadow-md border border-border'>
      <h2 className='text-xl font-medium text-foreground mb-4'>
        {t('listening.level.title')}
      </h2>
      <div className='flex flex-wrap gap-3'>
        {levels.map(level => (
          <button
            key={level.id}
            onClick={() => handleLevelClick(level.id)}
            className={`level-badge border ${
              activeLevel === level.id // Use activeLevel for styling
                ? `${level.color} border-2`
                : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
            }`}
          >
            {level.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LevelSelector;
