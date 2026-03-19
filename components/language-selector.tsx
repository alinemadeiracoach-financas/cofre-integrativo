import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { useState } from 'react';
import { useTranslate } from '@/hooks/use-translation';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

export function LanguageSelector() {
  const { language, changeLanguage, languages, languageNames } = useTranslate();
  const colors = useColors();
  const [isOpen, setIsOpen] = useState(false);

  const handleSelectLanguage = (lang: string) => {
    changeLanguage(lang);
    setIsOpen(false);
  };

  return (
    <>
      {/* Language Button */}
      <TouchableOpacity
        onPress={() => setIsOpen(true)}
        style={{
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        }}
      >
        <Text style={{ color: colors.foreground, fontSize: 14, fontWeight: '600' }}>
          🌐 {languageNames[language as keyof typeof languageNames]}
        </Text>
      </TouchableOpacity>

      {/* Language Modal */}
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              paddingTop: 16,
              paddingBottom: 32,
              maxHeight: '50%',
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: colors.foreground,
                paddingHorizontal: 16,
                marginBottom: 16,
              }}
            >
              Selecionar Idioma / Select Language / Seleccionar Idioma
            </Text>

            <ScrollView>
              {languages.map((lang) => (
                <TouchableOpacity
                  key={lang}
                  onPress={() => handleSelectLanguage(lang)}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                    backgroundColor:
                      language === lang ? colors.primary + '20' : 'transparent',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Text
                      style={{
                        fontSize: 24,
                        marginRight: 8,
                      }}
                    >
                      {lang === 'pt-BR' ? '🇧🇷' : lang === 'en-US' ? '🇺🇸' : '🇪🇸'}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: language === lang ? '700' : '500',
                          color: colors.foreground,
                        }}
                      >
                        {languageNames[lang as keyof typeof languageNames]}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: colors.muted,
                          marginTop: 2,
                        }}
                      >
                        {lang === 'pt-BR'
                          ? 'Português (Brasil)'
                          : lang === 'en-US'
                          ? 'English (United States)'
                          : 'Español (España)'}
                      </Text>
                    </View>
                    {language === lang && (
                      <Text style={{ fontSize: 20, color: colors.primary }}>✓</Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              onPress={() => setIsOpen(false)}
              style={{
                marginHorizontal: 16,
                marginTop: 16,
                paddingVertical: 12,
                borderRadius: 8,
                backgroundColor: colors.border,
              }}
            >
              <Text
                style={{
                  color: colors.foreground,
                  fontSize: 16,
                  fontWeight: '600',
                  textAlign: 'center',
                }}
              >
                Fechar / Close / Cerrar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}
