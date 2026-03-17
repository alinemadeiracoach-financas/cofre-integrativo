import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const colors = useColors();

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
            Faça login para acessar seu perfil
          </Text>
              <TouchableOpacity
                className="bg-primary px-8 py-3 rounded-full"
                onPress={() => router.push("/(tabs)")}
          >
            <Text className="text-white font-semibold">Entrar</Text>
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
            <Text className="text-3xl font-bold text-foreground">Perfil</Text>
            <Text className="text-base text-muted">Suas informações</Text>
          </View>

          {/* User Info Card */}
          <View className="bg-surface rounded-lg p-6 border border-border gap-4">
            <View className="items-center gap-3">
              <View className="w-20 h-20 bg-primary rounded-full items-center justify-center">
                <Text className="text-4xl">👤</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-foreground">
                  {user?.name || "Usuário"}
                </Text>
                <Text className="text-sm text-muted mt-1">
                  {user?.email || "Email não fornecido"}
                </Text>
              </View>
            </View>

            <View className="border-t border-border pt-4 gap-3">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">ID de Usuário:</Text>
                <Text className="text-sm font-semibold text-foreground">{user?.id}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Método de Login:</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {user?.loginMethod || "OAuth"}
                </Text>
              </View>
            </View>
          </View>

          {/* Statistics */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Estatísticas</Text>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border items-center">
                <Text className="text-2xl font-bold text-primary">0</Text>
                <Text className="text-xs text-muted mt-1">E-books Lidos</Text>
              </View>
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border items-center">
                <Text className="text-2xl font-bold text-primary">0</Text>
                <Text className="text-xs text-muted mt-1">Anotações</Text>
              </View>
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border items-center">
                <Text className="text-2xl font-bold text-primary">0</Text>
                <Text className="text-xs text-muted mt-1">Atividades</Text>
              </View>
            </View>
          </View>

          {/* Account Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Minha Conta</Text>
            
            <TouchableOpacity
              className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between"
              onPress={() => router.push("/purchases/history")}
            >
              <Text className="text-base text-foreground">Histórico de Compras</Text>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>
          </View>

          {/* Settings Section */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Configurações</Text>
            
            <TouchableOpacity className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between">
              <Text className="text-base text-foreground">Preferências de Leitura</Text>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between">
              <Text className="text-base text-foreground">Notificações</Text>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-surface rounded-lg p-4 border border-border flex-row items-center justify-between">
              <Text className="text-base text-foreground">Privacidade</Text>
              <Text className="text-xl text-muted">›</Text>
            </TouchableOpacity>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            className="bg-error py-4 rounded-lg items-center mt-4"
            onPress={handleLogout}
          >
            <Text className="text-white font-semibold text-base">Sair da Conta</Text>
          </TouchableOpacity>

          {/* Footer */}
          <View className="items-center gap-2 mt-4">
            <Text className="text-xs text-muted">E-book Reader v1.0.0</Text>
            <Text className="text-xs text-muted">© 2026 Todos os direitos reservados</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
