import { Modal, Pressable, Text, View } from 'react-native';
import { useState } from 'react';
import { useTranslate } from '@/hooks/use-translation';
import { useColors } from '@/hooks/use-colors';

interface LanguageSelectorButtonProps {
  compact?: boolean;
}

export function LanguageSelectorButton({ compact = false }: LanguageSelectorButtonProps) {
  const { language, changeLanguage, languages, languageNames } = useTranslate();
  const colors = useColors();
  const [showModal, setShowModal] = useState(false);

  const flagMap: Record<string, string> = {
    'pt-BR': '🇧🇷',
    'en-US': '🇺🇸',
    'es-ES': '🇪🇸',
  };

  if (compact) {
    // Compact button for headers
    return (
      <>
        <Pressable
          onPress={() => setShowModal(true)}
          className="flex-row items-center gap-1 px-3 py-2 rounded-full bg-surface border border-border"
        >
          <Text className="text-lg">{flagMap[language]}</Text>
          <Text className="text-xs font-semibold text-foreground">
            {language === 'pt-BR' ? 'PT' : language === 'en-US' ? 'EN' : 'ES'}
          </Text>
        </Pressable>

        <Modal
          visible={showModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowModal(false)}
        >
          <Pressable
            className="flex-1 bg-black/50 justify-center items-center"
            onPress={() => setShowModal(false)}
          >
            <View className="bg-background rounded-2xl p-4 gap-2 w-4/5">
              <Text className="text-lg font-bold text-foreground mb-2">Idioma</Text>
              {languages.map((lang) => (
                <Pressable
                  key={lang}
                  onPress={() => {
                    changeLanguage(lang);
                    setShowModal(false);
                  }}
                  className={`flex-row items-center gap-3 p-3 rounded-lg border ${
                    language === lang
                      ? 'bg-primary border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text className="text-2xl">{flagMap[lang]}</Text>
                  <Text
                    className={`flex-1 font-semibold ${
                      language === lang ? 'text-white' : 'text-foreground'
                    }`}
                  >
                    {languageNames[lang as keyof typeof languageNames]}
                  </Text>
                  {language === lang && <Text className="text-white text-lg">✓</Text>}
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Modal>
      </>
    );
  }

  // Full button for inline use
  return (
    <>
      <Pressable
        onPress={() => setShowModal(true)}
        className="flex-row items-center gap-2 px-4 py-3 rounded-lg bg-surface border border-border"
      >
        <Text className="text-2xl">{flagMap[language]}</Text>
        <View className="flex-1">
          <Text className="text-xs text-muted">Idioma</Text>
          <Text className="text-sm font-semibold text-foreground">
            {languageNames[language as keyof typeof languageNames]}
          </Text>
        </View>
        <Text className="text-lg text-muted">›</Text>
      </Pressable>

      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-2xl p-6 gap-4">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-2xl font-bold text-foreground">Selecionar Idioma</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Text className="text-2xl text-muted">✕</Text>
              </Pressable>
            </View>

            <View className="gap-3">
              {languages.map((lang) => (
                <Pressable
                  key={lang}
                  onPress={() => {
                    changeLanguage(lang);
                    setShowModal(false);
                  }}
                  className={`flex-row items-center gap-4 p-4 rounded-lg border ${
                    language === lang
                      ? 'bg-primary border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text className="text-3xl">{flagMap[lang]}</Text>
                  <View className="flex-1">
                    <Text
                      className={`text-base font-semibold ${
                        language === lang ? 'text-white' : 'text-foreground'
                      }`}
                    >
                      {languageNames[lang as keyof typeof languageNames]}
                    </Text>
                  </View>
                  {language === lang && (
                    <Text className="text-2xl text-white">✓</Text>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
