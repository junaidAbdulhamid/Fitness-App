import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PoseFrame, LandmarkType } from '../pose-detection/types';
import { FormViolation } from '../form-analysis/types';
import { projectLandmark, ProjectedPoint } from './landmarkProjector';
import { resolveJointColor } from './jointColorResolver';
import { SQUAT_BONES } from './boneDefinitions';
import { colors } from '../../core/theme/colors';
import { calculateJointAngles } from '../form-analysis/angleCalculator';

type BoneColor = { stroke: string; width: number };

const VIOLATION_BONE_JOINTS: Record<string, readonly LandmarkType[]> = {
  kneesCaving:       ['leftKnee', 'rightKnee', 'leftHip', 'rightHip'],
  insufficientDepth: ['leftKnee', 'rightKnee', 'leftHip', 'rightHip'],
  forwardLean:       ['leftShoulder', 'rightShoulder', 'leftHip', 'rightHip'],
};

function getBoneColor(
  a: LandmarkType,
  b: LandmarkType,
  violations: ReadonlyArray<FormViolation>,
): BoneColor {
  for (const v of violations) {
    const joints = VIOLATION_BONE_JOINTS[v.kind] ?? [];
    if (joints.includes(a) || joints.includes(b)) {
      return { stroke: colors.jointBad, width: 3 };
    }
  }
  return { stroke: colors.accent, width: 2.5 };
}

/** Renders a line between two points using a rotated View — works everywhere (no Skia needed). */
function BoneLine({
  p1,
  p2,
  color,
  width,
}: {
  p1: ProjectedPoint;
  p2: ProjectedPoint;
  color: string;
  width: number;
}) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const cx = (p1.x + p2.x) / 2;
  const cy = (p1.y + p2.y) / 2;

  return (
    <View
      style={{
        position: 'absolute',
        width: length,
        height: width,
        borderRadius: width / 2,
        backgroundColor: color,
        left: cx - length / 2,
        top: cy - width / 2,
        transform: [{ rotate: `${angle}deg` }],
        opacity: 0.9,
      }}
    />
  );
}

const KEY_JOINTS: LandmarkType[] = [
  'leftShoulder', 'rightShoulder',
  'leftHip', 'rightHip',
  'leftKnee', 'rightKnee',
  'leftAnkle', 'rightAnkle',
  'leftElbow', 'rightElbow',
  'leftWrist', 'rightWrist',
];

interface AngleLabel {
  key: string;
  x: number;
  y: number;
  angle: number;
  isViolation: boolean;
}

interface Props {
  frame: PoseFrame | null;
  violations: ReadonlyArray<FormViolation>;
  screenWidth: number;
  screenHeight: number;
}

export const SkeletonPainter = React.memo(
  ({ frame, violations, screenWidth, screenHeight }: Props) => {
    const projected = useMemo<Record<string, ProjectedPoint>>(() => {
      if (!frame) return {};
      return frame.landmarks.reduce<Record<string, ProjectedPoint>>((acc, lm) => {
        acc[lm.type] = projectLandmark(
          lm,
          screenWidth,
          screenHeight,
          frame.imageWidth,
          frame.imageHeight,
        );
        return acc;
      }, {});
    }, [frame, screenWidth, screenHeight]);

    const angleLabels = useMemo<AngleLabel[]>(() => {
      if (!frame) return [];
      const angles = calculateJointAngles(frame);
      if (!angles) return [];

      const kneesViolated = violations.some((v) => v.kind === 'kneesCaving');
      const leanViolated = violations.some((v) => v.kind === 'forwardLean');
      const labels: AngleLabel[] = [];

      const lKnee = projected['leftKnee'];
      const rKnee = projected['rightKnee'];
      const lHip = projected['leftHip'];

      if (lKnee) {
        labels.push({
          key: 'lKnee',
          x: lKnee.x - 36,
          y: lKnee.y - 14,
          angle: Math.round(angles.kneeAngleLeft),
          isViolation: kneesViolated,
        });
      }
      if (rKnee) {
        labels.push({
          key: 'rKnee',
          x: rKnee.x + 8,
          y: rKnee.y - 14,
          angle: Math.round(angles.kneeAngleRight),
          isViolation: kneesViolated,
        });
      }
      if (lHip) {
        labels.push({
          key: 'lHip',
          x: lHip.x - 38,
          y: lHip.y - 10,
          angle: Math.round(angles.hipAngleLeft),
          isViolation: leanViolated,
        });
      }

      return labels;
    }, [frame, projected, violations]);

    if (!frame) return null;

    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
        {/* Bones */}
        {SQUAT_BONES.map(([a, b]) => {
          const p1 = projected[a];
          const p2 = projected[b];
          if (!p1 || !p2) return null;
          const bc = getBoneColor(a, b, violations);
          return (
            <BoneLine key={`${a}-${b}`} p1={p1} p2={p2} color={bc.stroke} width={bc.width} />
          );
        })}

        {/* Joint dots */}
        {KEY_JOINTS.map((type) => {
          const pt = projected[type];
          if (!pt) return null;
          const jointColor = resolveJointColor(type, violations);
          return (
            <React.Fragment key={type}>
              {/* Halo */}
              <View
                style={[
                  styles.jointHalo,
                  { left: pt.x - 9, top: pt.y - 9, borderColor: `${jointColor}40` },
                ]}
              />
              {/* Core */}
              <View
                style={[
                  styles.jointDot,
                  { left: pt.x - 5, top: pt.y - 5, backgroundColor: jointColor },
                ]}
              />
            </React.Fragment>
          );
        })}

        {/* Angle labels */}
        {angleLabels.map((label) => (
          <Text
            key={label.key}
            style={[
              styles.angleLabel,
              { left: label.x, top: label.y },
              label.isViolation && styles.angleLabelError,
            ]}
          >
            {label.angle}°
          </Text>
        ))}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  jointHalo: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
  },
  jointDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  angleLabel: {
    position: 'absolute',
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  angleLabelError: {
    color: colors.error,
  },
});
