// Type shim (CAS merge, 2026-12-07): @types/react 19 moved JSX to React.JSX, while @react-three/fiber 8 still augments the
// global JSX namespace, so every <mesh>/<group>/<primitive> was a TS2339. Types only; no runtime effect.
import type {ThreeElements} from '@react-three/fiber';
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
