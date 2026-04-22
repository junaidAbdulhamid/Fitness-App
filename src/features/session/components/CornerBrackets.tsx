import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../../core/theme/colors';

const BRACKET_SIZE = 22;
const BRACKET_THICKNESS = 2;

function Bracket({ style }: { style: object }) {
  return <View style={[styles.bracket, style]} />;
}

export function CornerBrackets() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      {/* Top-left */}
      <View style={[styles.corner, styles.topLeft]}>
        <Bracket style={styles.bracketTopLeft} />
      </View>
      {/* Top-right */}
      <View style={[styles.corner, styles.topRight]}>
        <Bracket style={styles.bracketTopRight} />
      </View>
      {/* Bottom-left */}
      <View style={[styles.corner, styles.bottomLeft]}>
        <Bracket style={styles.bracketBottomLeft} />
      </View>
      {/* Bottom-right */}
      <View style={[styles.corner, styles.bottomRight]}>
        <Bracket style={styles.bracketBottomRight} />
      </View>
    </View>
  );
}

const C = colors.accent + '60'; // semi-transparent accent

const styles = StyleSheet.create({
  corner: {
    position: 'absolute',
    width: BRACKET_SIZE,
    height: BRACKET_SIZE,
  },
  topLeft: { top: 16, left: 16 },
  topRight: { top: 16, right: 16 },
  bottomLeft: { bottom: 80, left: 16 },
  bottomRight: { bottom: 80, right: 16 },
  bracket: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  bracketTopLeft: {
    top: 0, left: 0,
    width: BRACKET_SIZE, height: BRACKET_SIZE,
    borderTopWidth: BRACKET_THICKNESS, borderLeftWidth: BRACKET_THICKNESS,
    borderColor: C,
  },
  bracketTopRight: {
    top: 0, right: 0,
    width: BRACKET_SIZE, height: BRACKET_SIZE,
    borderTopWidth: BRACKET_THICKNESS, borderRightWidth: BRACKET_THICKNESS,
    borderColor: C,
  },
  bracketBottomLeft: {
    bottom: 0, left: 0,
    width: BRACKET_SIZE, height: BRACKET_SIZE,
    borderBottomWidth: BRACKET_THICKNESS, borderLeftWidth: BRACKET_THICKNESS,
    borderColor: C,
  },
  bracketBottomRight: {
    bottom: 0, right: 0,
    width: BRACKET_SIZE, height: BRACKET_SIZE,
    borderBottomWidth: BRACKET_THICKNESS, borderRightWidth: BRACKET_THICKNESS,
    borderColor: C,
  },
});
