import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Landmark, ListMusic, Newspaper, BookCopy } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/utils';

interface CategoryItem {
  name: string;
  icon: React.ElementType;
  subItems: string[];
}

interface AlbumCategoryListProps {
  categories?: CategoryItem[];
}

const AlbumCategoryList: React.FC<AlbumCategoryListProps> = ({
  categories,
}) => {
  const { t } = useTranslation();

  const defaultCategories: CategoryItem[] = [
    {
      name: t('listening.categories.textbooks'),
      icon: BookCopy,
      subItems: [
        t('listening.categories.subCategories.hskListening'),
        t('listening.categories.subCategories.hskResources'),
      ],
    },
    {
      name: t('listening.categories.news'),
      icon: Newspaper,
      subItems: [
        t('listening.categories.subCategories.cctvNews'),
        t('listening.categories.subCategories.localNews'),
      ],
    },
    {
      name: t('listening.categories.culture'),
      icon: Landmark,
      subItems: [
        t('listening.categories.subCategories.socialLife'),
        t('listening.categories.subCategories.traditionalCulture'),
        t('listening.categories.subCategories.modernChina'),
      ],
    },
  ];

  const finalCategories = categories || defaultCategories;

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center'>
          <ListMusic className='mr-2 h-5 w-5 text-teal-600' />{' '}
          {t('listening.categories.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        {finalCategories.map(category => (
          <div key={category.name}>
            <h3 className='font-semibold flex items-center mb-1'>
              <category.icon className='mr-2 h-4 w-4' /> {category.name}
            </h3>
            <ul className='space-y-1 pl-6 list-disc list-inside text-sm'>
              {category.subItems.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default AlbumCategoryList;
