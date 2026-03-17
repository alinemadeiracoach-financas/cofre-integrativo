import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { startOAuthLogin } from "@/constants/oauth";
import { useEffect } from "react";

export default function LoginScreen() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const colors = useColors();

  useEffect(() => {
    if (isAuthenticated && !loading) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, loading]);

  if (loading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View className="flex-1 justify-center gap-8">
          {/* Logo Section */}
          <View className="items-center gap-4">
            <View className="w-24 h-24 bg-primary rounded-full items-center justify-center">
              <Text className="text-4xl">📚</Text>
            </View>
            <Text className="text-3xl font-bold text-foreground">E-book Reader</Text>
            <Text className="text-base text-muted text-center">
              Leia, aprenda e compartilhe suas anotações
            </Text>
          </View>

          {/* Login Section */}
          <View className="gap-4">
            <TouchableOpacity
              className="bg-primary py-4 rounded-lg items-center active:opacity-80"
              onPress={() => startOAuthLogin()}
            >
              <Text className="text-white font-semibold text-base">Entrar com Manus</Text>
            </TouchableOpacity>

            <View className="flex-row items-center gap-3">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-muted text-sm">ou</Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            <TouchableOpacity
              className="border border-border py-4 rounded-lg items-center active:opacity-80"
              onPress={startOAuthLogin}
            >
              <Text className="text-foreground font-semibold text-base">Criar Conta</Text>
            </TouchableOpacity>
          </View>

          {/* Info Section */}
          <View className="gap-3">
            <View className="bg-surface rounded-lg p-4 gap-2 border border-border">
              <Text className="text-sm font-semibold text-foreground">✓ Acesso Seguro</Text>
              <Text className="text-xs text-muted">
                Seus dados são protegidos com autenticação OAuth
              </Text>
            </View>

            <View className="bg-surface rounded-lg p-4 gap-2 border border-border">
              <Text className="text-sm font-semibold text-foreground">✓ Sincronização</Text>
              <Text className="text-xs text-muted">
                Acesse seus e-books em qualquer dispositivo
              </Text>
            </View>

            <View className="bg-surface rounded-lg p-4 gap-2 border border-border">
              <Text className="text-sm font-semibold text-foreground">✓ Anotações</Text>
              <Text className="text-xs text-muted">
                Faça anotações e responda atividades
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View className="items-center gap-2">
            <Text className="text-xs text-muted text-center">
              Ao entrar, você concorda com nossos Termos de Serviço
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
