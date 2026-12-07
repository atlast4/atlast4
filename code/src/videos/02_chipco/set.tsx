// CHIPCO set: HQ plaza kit (hook, plaza, dawn) or an office-kit room per beat, + the hand-held chip and placards.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {HQ, ChipProp} from '../../engine/kits/hq/hq';
import {Room} from '../../engine/kits/office/office';
import {ThingsView} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'chipco/voice.wav', bed: null};
export const useSetData = () => null as any;
type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, tod}) => st.room ? <Room kind={st.room} f={f} lf={st.lf} k={st.k} /> : <HQ tod={tod} f={f} bars={st.plaza?.bars} petition={st.plaza?.petition} />;
export const SetAfter: React.FC<P> = ({f, st, cam}) => <>
  {st.chip && <ChipProp p={st.chip.p} s={st.chip.s} />}
  <ThingsView t={st.things} f={f} cam={cam} />
</>;
