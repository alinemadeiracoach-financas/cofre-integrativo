import {
  View,
  Text,
  TouchableOpacity,
  TextInput as RNTextInput,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";

export default function TOTPVerifyScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams();
  const colors = useColors();

  const [totpCode, setTotpCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");

  const handleVerifyTOTP = async () => {
    if (!totpCode.trim() || totpCode.length !== 6) {
      setError("Digite um código válido de 6 dígitos");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      // TODO: Call API to verify TOTP code
      // For now, simulate verification
      if (totpCode === "000000") {
        // Mock success
        Alert.alert("Sucesso", "Autenticação de dois fatores confirmada!", [
          {
            text: "Continuar",
            onPress: () => router.replace("/(tabs)"),
          },
        ]);
      } else {
        setError("Código inválido. Tente novamente.");
      }
    } catch (err) {
      setError("Erro ao verificar código. Tente novamente.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerifyBackupCode = async () => {
    if (!backupCode.trim()) {
      setError("Digite um código de backup");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      // TODO: Call API to verify backup code
      // For now, simulate verification
      Alert.alert("Sucesso", "Autenticação de dois fatores confirmada!", [
        {
          text: "Continuar",
          onPress: () => router.replace("/(tabs)"),
        },
      ]);
    } catch (err) {
      setError("Código de backup inválido. Tente novamente.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View className="flex-1 justify-center gap-8">
          {/* Header */}
          <View className="items-center gap-4">
            <View
              className="w-20 h-20 rounded-full items-center justify-center"
              style={{ backgroundColor: colors.primary + "20" }}
            >
              <Text className="text-4xl">🔐</Text>
            </View>
            <Text className="text-2xl font-bold text-foreground">
              Verificação de Segurança
            </Text>
            <Text className="text-base text-muted text-center">
              Digite o código de 6 dígitos do seu autenticador
            </Text>
          </View>

          {/* TOTP Input */}
          {!useBackupCode ? (
            <View className="gap-4">
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Código do Autenticador
                </Text>
                <RNTextInput
                  placeholder="000000"
                  value={totpCode}
                  onChangeText={(text) => {
                    setTotpCode(text.replace(/\D/g, "").slice(0, 6));
                    setError("");
                  }}
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!isVerifying}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    borderWidth: 2,
                    borderColor: colors.border,
                    borderRadius: 12,
                    fontSize: 24,
                    fontWeight: "bold",
                    textAlign: "center",
                    letterSpacing: 8,
                    color: colors.foreground,
                  }}
                  placeholderTextColor={colors.muted}
                />
              </View>

              {error && (
                <View
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: colors.error + "20" }}
                >
                  <Text style={{ color: colors.error, fontSize: 14 }}>
                    {error}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                className={`py-4 rounded-lg items-center ${
                  isVerifying ? "opacity-50" : ""
                }`}
                style={{ backgroundColor: colors.primary }}
                onPress={handleVerifyTOTP}
                disabled={isVerifying || totpCode.length !== 6}
              >
                {isVerifying ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-semibold text-base">
                    Verificar
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setUseBackupCode(true);
                  setError("");
                  setTotpCode("");
                }}
              >
                <Text className="text-primary font-semibold text-center">
                  Usar código de backup
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Backup Code Input */
            <View className="gap-4">
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Código de Backup
                </Text>
                <RNTextInput
                  placeholder="Digite seu código de backup"
                  value={backupCode}
                  onChangeText={(text) => {
                    setBackupCode(text);
                    setError("");
                  }}
                  editable={!isVerifying}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    borderWidth: 2,
                    borderColor: colors.border,
                    borderRadius: 12,
                    color: colors.foreground,
                  }}
                  placeholderTextColor={colors.muted}
                />
              </View>

              {error && (
                <View
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: colors.error + "20" }}
                >
                  <Text style={{ color: colors.error, fontSize: 14 }}>
                    {error}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                className={`py-4 rounded-lg items-center ${
                  isVerifying ? "opacity-50" : ""
                }`}
                style={{ backgroundColor: colors.primary }}
                onPress={handleVerifyBackupCode}
                disabled={isVerifying || !backupCode.trim()}
              >
                {isVerifying ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-semibold text-base">
                    Verificar
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setUseBackupCode(false);
                  setError("");
                  setBackupCode("");
                }}
              >
                <Text className="text-primary font-semibold text-center">
                  Voltar ao código de autenticador
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Info */}
          <View
            className="p-4 rounded-lg gap-2"
            style={{ backgroundColor: colors.surface }}
          >
            <Text className="text-sm font-semibold text-foreground">
              💡 Dica de Segurança
            </Text>
            <Text className="text-xs text-muted">
              {useBackupCode
                ? "Use um código de backup apenas se não conseguir acessar seu autenticador."
                : "Abra seu aplicativo autenticador para obter o código de 6 dígitos."}
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
