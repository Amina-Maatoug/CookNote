import Svg, { Circle, Path } from 'react-native-svg';

type IconName = 'eye' | 'eye-off' | 'heart' | 'arrow-left' | 'user';

interface AppIconProps {
  name: IconName;
  size: number;
  color: string;
  filled?: boolean;
}

export function AppIcon({ name, size, color, filled = false }: AppIconProps) {
  if (name === 'eye') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle
          cx={12}
          cy={12}
          r={3}
          stroke={color}
          strokeWidth={2}
        />
      </Svg>
    );
  }

  if (name === 'eye-off') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a14.5 14.5 0 0 1-3.2 3.9M6.6 6.6C3.6 8.3 2 12 2 12s3.6 7 10 7a10.9 10.9 0 0 0 4.1-.8"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  if (name === 'arrow-left') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M19 12H5m7 7-7-7 7-7"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  if (name === 'user') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle
          cx={12}
          cy={8}
          r={4}
          stroke={color}
          strokeWidth={2}
        />
        <Path
          d="M20 21a8 8 0 0 0-16 0"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
