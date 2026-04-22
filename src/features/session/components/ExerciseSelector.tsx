import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '../../../core/theme/colors';

interface Exercise {
  id: string;
  label: string;
  available: boolean;
}

const EXERCISES: Exercise[] = [
  { id: 'squat',     label: 'Squat',       available: true },
  { id: 'deadlift',  label: 'Deadlift',    available: false },
  { id: 'bench',     label: 'Bench Press', available: false },
];

interface Props {
  visible: boolean;
  selected: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function ExerciseSelector({ visible, selected, onSelect, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <BlurView intensity={60} tint="dark" style={styles.sheet}>
          <View style={styles.sheetBorder}>
            <Text style={styles.title}>Select Exercise</Text>
            {EXERCISES.map((ex) => (
              <TouchableOpacity
                key={ex.id}
                style={[
                  styles.row,
                  selected === ex.id && styles.rowSelected,
                  !ex.available && styles.rowDisabled,
                ]}
                onPress={() => {
                  if (ex.available) {
                    onSelect(ex.id);
                    onClose();
                  }
                }}
                activeOpacity={ex.available ? 0.7 : 1}
              >
                <Text style={[styles.rowLabel, !ex.available && styles.rowLabelDisabled]}>
                  {ex.label}
                </Text>
                {!ex.available && <Text style={styles.soon}>SOON</Text>}
                {selected === ex.id && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </BlurView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheet: {
    width: 260,
    borderRadius: 20,
    overflow: 'hidden',
  },
  sheetBorder: {
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceBorder,
    padding: 20,
  },
  title: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  rowSelected: {},
  rowDisabled: { opacity: 0.4 },
  rowLabel: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  rowLabelDisabled: {
    color: colors.textSecondary,
  },
  soon: {
    color: colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  check: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '700',
  },
});
