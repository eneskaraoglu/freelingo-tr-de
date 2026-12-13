import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle } from 'react-native';

import { t } from '../../i18n';
import { insertText, type Selection } from './insertText';
import { space, useTheme, useThemedStyles, type Palette } from './theme';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  label: string;
  editable: boolean;
  // Letters of the answer language that phone keyboards may lack (language
  // profile `keyboardLetters`, SPEC §6.4); none = no bar.
  letters?: readonly string[];
  multiline?: boolean;
  style?: StyleProp<TextStyle>;
};

// A typed answer: the text field and, for languages that need it, a row of
// special letters above it that type at the cursor.
export function AnswerInput({ value, onChangeText, label, editable, letters, multiline, style }: Props) {
  const styles = useThemedStyles(makeStyles);
  const colors = useTheme();
  const selection = useRef<Selection | undefined>(undefined);
  const [forced, setForced] = useState<Selection | undefined>(undefined);

  const insert = (letter: string) => {
    const next = insertText(value, selection.current, letter);
    selection.current = { start: next.cursor, end: next.cursor };
    setForced(selection.current);
    onChangeText(next.text);
  };

  return (
    <View style={styles.container}>
      {letters?.length ? (
        <View style={styles.bar}>
          {letters.map((letter) => (
            <Pressable
              key={letter}
              accessibilityRole="button"
              accessibilityLabel={t.lesson.insertLetter(letter)}
              disabled={!editable}
              onPress={() => insert(letter)}
              style={({ pressed }) => [styles.key, pressed && styles.pressed]}
            >
              <Text style={styles.keyText}>{letter}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        placeholder={label}
        value={value}
        editable={editable}
        onChangeText={onChangeText}
        onSelectionChange={(e) => {
          selection.current = e.nativeEvent.selection;
          if (forced) setForced(undefined);
        }}
        {...(forced ? { selection: forced } : {})}
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
        multiline={multiline}
        style={style}
      />
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    container: { gap: space.sm },
    bar: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
    key: {
      minWidth: 48,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.border,
      borderRadius: 10,
      backgroundColor: colors.background,
    },
    pressed: { opacity: 0.6 },
    keyText: { fontSize: 20, fontWeight: '600', color: colors.text },
  });
