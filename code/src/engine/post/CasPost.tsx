// ENGINE post/CasPost.tsx - the OPT-IN CAS composer (see post/cas.ts for how to switch it on).
// Order (claude-animated-shorts Bridge.tsx): [kit AO + subject pool, opt-in] -> CAS ink (own Pass, before the blur so lines blur
// with what they belong to) -> lens pre -> lens main -> bloom (thr 1.0, HDR emissives only) -> NEUTRAL tone map ->
// grade (display-referred, last). MSAA 4. Pixel sizes are specified at 1080x1920 and scale with output height / 1920
// (ink widths, lens CoC, bloom mip chain).
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {EffectComposer} from '@react-three/postprocessing';
import {BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode} from 'postprocessing';
import {CasInkPass} from './cas_ink';
import {CasLensBlur, CasGrainEffect} from './cas_lens';
import {CasGradeEffect, GRADES, casGradeFor, GRADE_NIGHT_KIT} from './cas_grade';
import {casOptions, casDof, type CasOptions} from './cas';
import {GradeEffect} from '../look/ink';
import {LOOK_GRADE, LOOK_BLACK, LOOK_PREM, LOOK_COLOUR, X, XV, type Tod} from '../look/look';
import {AOPass, PREM, ColourEffect} from '../look/premium';
import * as STORY_LOOK from '@story/look';

const GK: {sat?: number; ev?: number} = (STORY_LOOK as any).GRADE_K ?? {};

/** CAS bloom: its MIP chain always starts at 540x960 (half of 1080x1920) whatever the output size, so the glow keeps
 *  the same size relative to the frame at 540, 1080 and 1440 widths. ADD blend is HDR-safe. */
const makeBloom = (o: CasOptions['bloom']) => {
  const b = new BloomEffect({blendFunction: BlendFunction.ADD, intensity: o.intensity, luminanceThreshold: o.threshold, luminanceSmoothing: o.smoothing, mipmapBlur: true, levels: o.levels, radius: o.radius});
  const mip = (b as any).mipmapBlurPass;
  if (mip?.setSize) { const setSize = mip.setSize.bind(mip); mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920); }
  return b;
};

const _sv = new THREE.Vector3();
export const CasPost: React.FC<{k: number; focus: number; cInf: number; tod: Tod; anchor: THREE.Vector3; rt: number; shot: string}> = ({k, focus, cInf, tod, anchor, rt, shot}) => {
  const {camera, scene} = useThree();
  const O = useMemo(casOptions, []);
  const fx = useMemo(() => {
    const A = LOOK_PREM.ao;
    const ao = O.ao ? new AOPass(camera as THREE.PerspectiveCamera, {radius: XV('aor', A.radius), strength: XV('ao', A.strength), bias: 0.004, color: A.color, scale: A.scale, gain: XV('aog', A.gain)}) : null;
    const {on: _on, ...inkOpts} = O.ink;
    const ink = new CasInkPass(scene, camera as THREE.PerspectiveCamera, inkOpts);
    const lens = new CasLensBlur({maxCoC: O.lens.maxCoC, nearScale: O.lens.nearScale});
    const bloom = makeBloom(O.bloom);
    const tone = new ToneMappingEffect({mode: ToneMappingMode.NEUTRAL});
    const casGrade = O.grade === 'cas' ? new CasGradeEffect(GRADES.day, O.gradeStrength ?? 1) : null;
    const kitGrade = O.grade === 'kit' ? new GradeEffect(LOOK_GRADE.day, 1) : null;
    if (kitGrade) kitGrade.black = LOOK_BLACK;
    const cv = O.colour && LOOK_COLOUR ? new ColourEffect(LOOK_COLOUR.day) : null;
    const grain = O.grain > 0 ? new CasGrainEffect({amount: O.grain, cellPx: 1.5}) : null;
    return {ao, ink, lens, bloom, tone, casGrade, kitGrade, cv, grain};
  }, [camera, scene, O]);

  // lens: CAS DOF table (mapped from the camera's per-size value) + the story's optional dofAt hook
  const d = casDof(rt, shot, cInf, focus, O.lens.scale);
  fx.lens.focus = d.focus; fx.lens.cInf = O.lens.on && !X('nolens') ? d.cInf : 0;
  // AO + subject light pool exactly as the kit chain drives them
  const P = LOOK_PREM;
  PREM.premCookie.value.x = XV('cookie', P.cookie.strength); PREM.premCookie.value.y = XV('ck', P.cookie.tile); PREM.premMacro.value.x = XV('macro', P.macro); PREM.premMacro.value.w = XV('macroh', P.macroGround); PREM.premGround.value.x = XV('ground', P.ground);
  if (fx.ao) {
    fx.ao.enabledAO = XV('ao', P.ao.strength) > 0;
    camera.updateMatrixWorld(); _sv.copy(anchor).project(camera);
    fx.ao.set({subj: new THREE.Vector2(_sv.x * 0.5 + 0.5, _sv.y * 0.5 + 0.5), pool: [XV('pool', P.pool.gain), XV('edge', P.pool.edge), XV('poolr', P.pool.radius)], fg: [XV('fg', 0), 0.35, 0.85], focus: d.focus});
  }
  // grade
  if (fx.casGrade) {
    const q = O.gradeSat ?? GK.sat ?? 1, pr = {...GRADES, ...(O.gradePresets ?? {})};
    const sat = (g: typeof GRADES.day) => ({...g, sat: [g.sat[0] * q, g.sat[1] * q, g.sat[2] * q] as [number, number, number]});
    casGradeFor(fx.casGrade, tod, k, O.gradeStrength ?? 1, {day: sat(pr.day), golden: sat(pr.golden)});
    void GRADE_NIGHT_KIT;
  }
  if (fx.kitGrade) { const G = LOOK_GRADE[tod], q = GK.sat ?? 1; fx.kitGrade.set({...G, sat: [G.sat[0] * q, G.sat[1] * q, G.sat[2] * q]}, GRADE_NIGHT_KIT, k); }
  if (fx.cv && LOOK_COLOUR) fx.cv.set(LOOK_COLOUR[tod]);
  if (fx.grain) fx.grain.seed = Math.round(rt * 30);
  useEffect(() => () => { fx.ink.dispose(); fx.lens.dispose(); fx.ao?.dispose(); }, [fx]);

  return useMemo(() => {
    const inkOn = O.ink.on !== false && !X('noink'), lensOn = O.lens.on, bloomOn = O.bloom.on && !X('nobloom');
    return (
      <EffectComposer multisampling={4}>
        {fx.ao ? <primitive object={fx.ao} dispose={null} /> : null}
        {inkOn ? <primitive object={fx.ink} dispose={null} /> : null}
        {lensOn && O.lens.pre ? <primitive object={fx.lens.pre} dispose={null} /> : null}
        {lensOn ? <primitive object={fx.lens.main} dispose={null} /> : null}
        {bloomOn ? <primitive object={fx.bloom} dispose={null} /> : null}
        <primitive object={fx.tone} dispose={null} />
        {fx.cv && !X('nocolour') ? <primitive object={fx.cv} dispose={null} /> : null}
        {fx.casGrade && !X('nograde') ? <primitive object={fx.casGrade} dispose={null} /> : null}
        {fx.kitGrade && !X('nograde') ? <primitive object={fx.kitGrade} dispose={null} /> : null}
        {fx.grain ? <primitive object={fx.grain} dispose={null} /> : null}
      </EffectComposer>);
  }, [fx, O]);
};
