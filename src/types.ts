export type Easing =
  | 'linear'
  | 'in-cubic'
  | 'out-cubic'
  | 'in-out-cubic'
  | 'in-back'
  | 'out-back'
  | 'in-out-back'
  | 'in-elastic'
  | 'out-elastic'
  | 'in-out-elastic'
  | 'beat';

export type PositionValue = number | string;

export interface AnimationFrom {
  x?: PositionValue;
  y?: PositionValue;
  opacity?: number;
  scale?: number;
}

export interface Overlay {
  t: number;
  until: number;
  text: string;
  x?: PositionValue;
  y?: PositionValue;
  from?: AnimationFrom;
  animateUntil?: number;
  ease?: Easing;
  font?: string;
  size?: number;
  color?: string;
  stroke?: number;
  strokeColor?: string;
  shadow?: boolean;
  shadowColor?: string;
  shadowX?: number;
  shadowY?: number;
  box?: boolean;
  boxColor?: string;
  boxBorderW?: number;
  opacity?: number;
  beats?: number[];
}

export interface KineticSpec {
  width: number;
  height: number;
  fps?: number;
  overlays: Overlay[];
  defaultFont?: string;
  defaultSize?: number;
  defaultColor?: string;
}

export interface ResolvedOverlay extends Required<Omit<Overlay, 'from' | 'beats' | 'animateUntil'>> {
  from?: AnimationFrom;
  animateUntil: number;
  beats?: number[];
}
