import React from 'react';
import {
  Backpack,
  Blocks,
  BookOpen,
  Footprints,
  Gamepad2,
  Headphones,
  Home,
  Laptop,
  Shirt,
  Smartphone,
  Trophy,
  Watch,
} from 'lucide-react';

interface Props {
  name: string;
  className?: string;
}

export const CategoryIcon: React.FC<Props> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Laptop':
      return <Laptop className={className} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} />;
    case 'Headphones':
      return <Headphones className={className} />;
    case 'Shirt':
      return <Shirt className={className} />;
    case 'Footprints':
      return <Footprints className={className} />;
    case 'Watch':
      return <Watch className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'Backpack':
      return <Backpack className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Blocks':
      return <Blocks className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    default:
      return <Smartphone className={className} />;
  }
};
