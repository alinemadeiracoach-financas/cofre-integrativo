import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";

export default function AdminLoginScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();
  const colors = useColors();
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        if (isAuthenticated && user) {
          // Check if user is admin (this would be set by backend)
          const storedAdminToken = await SecureStore.getItemAsync("admin_token");
          setAdminToken(storedAdminToken);
          
          if (storedAdminToken) {
            router.replace("/admin/dashboard");
          }
        }
      } catch (error) {
        console.error("Error checking admin status:", error);
      } finally {
        setIsCheckingAdmin(false);
      }
    };

    checkAdminStatus();
  }, [isAuthenticated, user]);

  if (loading || isCheckingAdmin) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="p-6">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
          <View className="flex-1 justify-center gap-8">
            {/* Logo Section */}
            <View className="items-center gap-4">
              <View className="w-24 h-24 bg-primary rounded-full items-center justify-center">
                <Text className="text-4xl">⚙️</Text>
              </View>
              <Text className="text-3xl font-bold text-foreground">Painel Admin</Text>
              <Text className="text-base text-muted text-center">
                Acesso exclusivo para administradores
              </Text>
            </View>

            {/* Login Info */}
            <View className="bg-surface rounded-lg p-4 gap-2 border border-border">
              <Text className="text-sm font-semibold text-foreground">
                ℹ️ Faça login com sua conta
              </Text>
              <Text className="text-xs text-muted">
                Se sua conta tiver permissões de administrador, você terá acesso ao painel.
              </Text>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              className="bg-primary py-4 rounded-lg items-center"
              onPress={() => router.push("/auth/login")}
            >
              <Text className="text-white font-semibold text-base">Fazer Login</Text>
            </TouchableOpacity>

            {/* Footer */}
            <View className="items-center gap-2">
              <Text className="text-xs text-muted text-center">
                Você será redirecionado para o painel após fazer login com uma conta de administrador
              </Text>
            </View>
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="flex items-center justify-center p-6">
      <View className="gap-4 items-center">
        <Text className="text-2xl font-bold text-foreground text-center">
          Acesso Negado
        </Text>
        <Text className="text-base text-muted text-center">
          Sua conta não tem permissões de administrador
        </Text>
        <TouchableOpacity
          className="bg-primary px-8 py-3 rounded-full"
          onPress={() => router.push("/(tabs)")}
        >
          <Text className="text-white font-semibold">Voltar ao App</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
