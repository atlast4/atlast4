// MONA LISA set: museum-kit room per beat + the portrait (wall / hands / case / trunk / counter) and the story props.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {Museum, MonaLisa, GlassCase, Trunk, Easel, Handcuffs, Paper, signTex} from '../../engine/kits/museum/museum';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'monalisa/voice.wav', bed: null};
export const useSetData = () => null as any;
type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1);
export const SetBefore: React.FC<P> = ({f, st}) => <Museum kind={st.room} f={f} lf={st.lf} k={st.k} />;
/** the signature card on the counter: "Leonardo" written in as the pen moves (k 0..1) */
const Card: React.FC<{p: [number, number, number]; k: number}> = ({p, k}) => {
  const steps = Math.round(k * 8), m = useMemo(() => lookToon({map: signTex([['Leonardo'.slice(0, Math.max(1, steps)), 1]], {w: 512, h: 256, bg: '#f4ead6', fg: '#1c2a5a', border: '#b8902e', font: '"Brush Script MT", "Segoe Script", cursive'})}), [steps]);
  return <group position={p} rotation={[-Math.PI / 2 + 0.05, 0, 0.12]}>
    <mesh geometry={PLANE} material={m} scale={[0.62, 0.31, 1]} />
    <mesh geometry={BOX} material={lookToon({color: '#1c1a22'})} position={[-0.3 + 0.55 * k, 0.04, 0.06]} rotation={[0.3, 0, -0.6]} scale={[0.02, 0.2, 0.02]} />
  </group>;
};
export const SetAfter: React.FC<P> = ({st}) => <>
  {st.mona && <MonaLisa p={st.mona.p} ry={st.mona.ry} rx={st.mona.rx} rz={st.mona.rz} s={st.mona.s} wrap={st.mona.wrap} />}
  {st.glass && <GlassCase p={st.glass.p} ry={st.glass.ry} rx={st.glass.rx} s={0.95} />}
  {st.trunk && <Trunk p={st.trunk.p} ry={st.trunk.ry} lid={st.trunk.lid} mona={st.trunk.mona} />}
  {st.easel && <Easel p={st.easel.p} ry={st.easel.ry} k={st.easel.k} />}
  {st.papers.map((q, i) => <Paper key={i} {...q} />)}
  {st.cuffs && <Handcuffs p={st.cuffs.p} s={1.2} />}
  {st.card && <Card p={st.card.p} k={st.card.k} />}
  {st.pad && <group position={st.pad.p} rotation={[0, 0.3, 0]}><mesh geometry={BOX} material={lookToon({color: '#f4ead6'})} scale={[0.32, 0.015, 0.42]} /><mesh geometry={BOX} material={lookToon({color: '#1c1a22'})} position={[0.05, 0.03, 0.05]} rotation={[0, 0, 1.2]} scale={[0.015, 0.18, 0.015]} /></group>}
</>;
