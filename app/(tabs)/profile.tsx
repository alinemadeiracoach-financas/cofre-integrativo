import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Modal, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useTranslate } from "@/hooks/use-translation";
import { useState } from "react";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const colors = useColors();
  const { t, language, changeLanguage, languages, languageNames } = useTranslate();
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  if (loading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            {t('auth.loginRequired', 'Faça login para acessar seu perfil')}
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.push("/(tabs)")}
          >
            <Text className="text-white font-semibold">{t('common.enter', 'Entrar')}</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/auth/login");
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">{t('profile.title', 'Perfil')}</Text>
            <Text className="text-base text-muted">{t('profile.subtitle', 'Suas informações')}</Text>
          </View>

          {/* User Info Card */}
          <View className="bg-surface rounded-lg p-6 border border-border gap-4">
            <View className="items-center gap-3">
              <View className="w-20 h-20 bg-primary rounded-full items-center justify-center">
                <Text className="text-4xl">👤</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-foreground">
                  {user?.name || t('common.user', 'Usuário')}
                </Text>
                <Text className="text-sm text-muted mt-1">
                  {user?.email || t('common.emailNotProvided', 'Email não fornecido')}
                </Text>
              </View>
            </View>

            <View className="border-t border-border pt-4 gap-3">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">{t('profile.userId', 'ID de Usuário')}:</Text>
                <Text className="text-sm font-semibold text-foreground">{user?.id}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">{t('profile.loginMethod', 'Método de Login')}:</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {user?.loginMethod || "OAuth"}
                </Text>
              </View>
            </View>
          </View>

          {/* Statistics */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">{t('profile.statistics', 'Estatísticas')}</Text>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border items-center">
                <Text className="text-2xl font-bold text-primary">0</Text>
                <Text className="text-xs text-muted mt-1">{t('profile.ebooksRead', 'E-books Lidos')}</Text>
              </View>
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border items-center">
                <Text className="text-2xl font-bold text-primary">0</Text>
                <Text className="text-xs text-muted mt-1">{t('profile.notes', 'Anotações')}</Text>
              </View>
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border items-center">
                <Text className="text-2xl font-bold text-primary">0</Text>
                <Text className="text-xs text-muted mt-1">{t('profile.activities', 'Atividades')}</Text>
              </View>
            </View>
          </View>

          {/* Account Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">{t('profile.myAccount', 'Minha Conta')}</Text>
            
            <TouchableOpacity
              className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between"
              onPress={() => router.push("/purchases/orders")}
            >
              <Text className="text-base text-foreground">{t('profile.myOrders', 'Meus Pedidos')}</Text>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>
          </View>

          {/* Settings Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">{t('profile.settings', 'Configurações')}</Text>
            
            {/* Language Selector */}
            <TouchableOpacity 
              className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between"
              onPress={() => setShowLanguageModal(true)}
            >
              <View className="flex-row items-center gap-2">
                <Text className="text-2xl">🌐</Text>
                <View>
                  <Text className="text-base text-foreground">Idioma</Text>
                  <Text className="text-xs text-muted mt-1">{languageNames[language as keyof typeof languageNames]}</Text>
                </View>
              </View>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between">
              <Text className="text-base text-foreground">{t('profile.readingPreferences', 'Preferências de Leitura')}</Text>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between">
              <Text className="text-base text-foreground">{t('profile.notifications', 'Notificações')}</Text>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between">
              <Text className="text-base text-foreground">{t('profile.privacy', 'Privacidade')}</Text>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            className="bg-error py-4 rounded-lg items-center mt-4"
            onPress={handleLogout}
          >
            <Text className="text-white font-semibold text-base">{t('profile.logout', 'Sair da Conta')}</Text>
          </TouchableOpacity>

          {/* Footer */}
          <View className="items-center gap-2 mt-4">
            <Text className="text-xs text-muted">E-book Reader v1.0.0</Text>
            <Text className="text-xs text-muted">© 2026 Todos os direitos reservados</Text>
          </View>
        </View>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-2xl p-6 gap-4">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-2xl font-bold text-foreground">Selecionar Idioma</Text>
              <Pressable onPress={() => setShowLanguageModal(false)}>
                <Text className="text-2xl text-muted">✕</Text>
              </Pressable>
            </View>

            {/* Language Options */}
            <View className="gap-3">
              {languages.map((lang) => (
                <Pressable
                  key={lang}
                  onPress={() => {
                    changeLanguage(lang);
                    setShowLanguageModal(false);
                  }}
                  className={`flex-row items-center gap-4 p-4 rounded-lg border ${
                    language === lang
                      ? 'bg-primary border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text className="text-3xl">
                    {lang === 'pt-BR' ? '🇧🇷' : lang === 'en-US' ? '🇺🇸' : '🇪🇸'}
                  </Text>
                  <View className="flex-1">
                    <Text className={`text-base font-semibold ${
                      language === lang ? 'text-white' : 'text-foreground'
                    }`}>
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
    </ScreenContainer>
  );
}
