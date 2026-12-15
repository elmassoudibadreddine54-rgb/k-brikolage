import {
  Droplets,
  Hammer,
  KeyRound,
  Laptop,
  Refrigerator,
  Smartphone,
  Sun,
  Tv,
  Video,
  Wifi,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';

interface ServiceIconProps {
  name: string;
  className?: string;
}

export function ServiceIcon({ name, className = 'w-6 h-6' }: ServiceIconProps) {
  switch (name) {
    case 'Video':
      return <Video className={className} aria-hidden="true" />;
    case 'Refrigerator':
      return <Refrigerator className={className} aria-hidden="true" />;
    case 'Wind':
      return <Wind className={className} aria-hidden="true" />;
    case 'Smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'Laptop':
      return <Laptop className={className} aria-hidden="true" />;
    case 'Tv':
      return <Tv className={className} aria-hidden="true" />;
    case 'Wifi':
      return <Wifi className={className} aria-hidden="true" />;
    case 'Zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'Droplets':
      return <Droplets className={className} aria-hidden="true" />;
    case 'Sun':
      return <Sun className={className} aria-hidden="true" />;
    case 'KeyRound':
      return <KeyRound className={className} aria-hidden="true" />;
    case 'Hammer':
      return <Hammer className={className} aria-hidden="true" />;
    default:
      return <Wrench className={className} aria-hidden="true" />;
  }
}
