import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { LiveSessionScreen } from './src/features/session/LiveSessionScreen';
import { PostSetScreen } from './src/features/post-set/PostSetScreen';
import { PostSetSummary } from './src/features/post-set/types';

export default function App() {
  const [postSetSummary, setPostSetSummary] = useState<PostSetSummary | null>(null);
  const [setNumber, setSetNumber] = useState(1);
  const [weightLbs] = useState<number | null>(null);

  const handleSetComplete = (summary: PostSetSummary) => {
    setPostSetSummary(summary);
  };

  const handleClose = () => {
    setPostSetSummary(null);
  };

  const handleNextSet = () => {
    setSetNumber((n) => n + 1);
    setPostSetSummary(null);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {postSetSummary !== null ? (
          <PostSetScreen
            summary={postSetSummary}
            onClose={handleClose}
            onNextSet={handleNextSet}
          />
        ) : (
          <LiveSessionScreen
            setNumber={setNumber}
            weightLbs={weightLbs}
            onSetComplete={handleSetComplete}
          />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
