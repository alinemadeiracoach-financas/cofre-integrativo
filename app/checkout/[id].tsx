import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import { TextInput as RNTextInput } from "react-native";

export default function CheckoutScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { isAuthenticated, user } = useAuth();
  const colors = useColors();

  const ebookId = typeof id === "string" ? parseInt(id, 10) : 0;
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    "pagseguro" | "mercadopago"
  >("pagseguro");
  const [isProcessing, setIsProcessing] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const { data: ebook, isLoading } = trpc.ebooks.getById.useQuery({ id: ebookId });
  const { data: hasPurchased } = trpc.purchases.hasPurchased.useQuery(
    { ebookId },
    { enabled: isAuthenticated }
  );

  const createPurchaseMutation = trpc.purchases.create.useMutation();

  const calculateDiscount = () => {
    if (!appliedCoupon || !ebook) return 0;

    let discount = 0;
    if (appliedCoupon.discountType === "percentage") {
      discount = Math.floor((ebook.price * appliedCoupon.discountValue) / 100);
    } else {
      discount = appliedCoupon.discountValue * 100; // Convert to cents
    }

    // Apply max discount limit if set
    if (appliedCoupon.maxDiscountAmount) {
      discount = Math.min(discount, appliedCoupon.maxDiscountAmount);
    }

    // Don't discount more than the price
    return Math.min(discount, ebook.price);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("Digite um código de cupom");
      return;
    }

    setValidatingCoupon(true);
    setCouponError("");

    try {
      // TODO: Call API to validate coupon
      // For now, simulate validation
      const mockCoupon = {
        id: 1,
        code: couponCode.toUpperCase(),
        discountType: "percentage",
        discountValue: 10,
        maxDiscountAmount: null,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        active: 1,
      };

      // Validate coupon
      const now = new Date();
      if (new Date(mockCoupon.validUntil) < now) {
        setCouponError("Este cupom expirou");
        setValidatingCoupon(false);
        return;
      }

      setAppliedCoupon(mockCoupon);
      setCouponCode("");
    } catch (error) {
      setCouponError("Cupom inválido");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCheckout = async () => {
    if (!ebook || !user) {
      Alert.alert("Erro", "Informações do e-book ou usuário não encontradas");
      return;
    }

    setIsProcessing(true);

    try {
      // Simular transação (em produção, você redirecionará para o gateway de pagamento)
      const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const discount = calculateDiscount();
      const finalPrice = Math.max(0, ebook.price - discount);

      // Criar compra no banco de dados
      await createPurchaseMutation.mutateAsync({
        ebookId,
        price: finalPrice,
        paymentMethod: selectedPaymentMethod,
        transactionId,
        couponId: appliedCoupon?.id,
        discountAmount: discount,
      });

      Alert.alert(
        "Sucesso!",
        "Compra realizada com sucesso! Você já pode acessar o e-book.",
        [
          {
            text: "Ir para o E-book",
            onPress: () => router.push(`/reader/${ebookId}`),
          },
          {
            text: "Voltar à Loja",
            onPress: () => router.push("/(tabs)/store"),
          },
        ]
      );
    } catch (error) {
      console.error("Erro ao processar compra:", error);
      Alert.alert("Erro", "Falha ao processar a compra. Tente novamente.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            Faça login para continuar
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.push("/auth/login")}
          >
            <Text className="text-white font-semibold">Entrar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  if (isLoading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!ebook) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Text className="text-2xl font-bold text-foreground text-center">
            E-book não encontrado
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.back()}
          >
            <Text className="text-white font-semibold">Voltar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  if (hasPurchased) {
    return (
      <ScreenContainer className="flex items-center justify-center p-6">
        <View className="gap-4 items-center">
          <View className="w-20 h-20 bg-success rounded-full items-center justify-center">
            <Text className="text-4xl">✓</Text>
          </View>
          <Text className="text-2xl font-bold text-foreground text-center">
            Você já possui este e-book!
          </Text>
          <Text className="text-base text-muted text-center">
            Clique abaixo para começar a ler
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-3 rounded-full"
            onPress={() => router.push(`/reader/${ebookId}`)}
          >
            <Text className="text-white font-semibold">Ler E-book</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary font-semibold text-lg">←</Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-foreground">Checkout</Text>
          </View>

          {/* Order Summary */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-4">
            <Text className="text-lg font-semibold text-foreground">Resumo do Pedido</Text>

            {/* Book Info */}
            <View className="flex-row gap-4 pb-4 border-b border-border">
              <View className="w-16 h-24 bg-primary rounded-lg items-center justify-center">
                <Text className="text-2xl">📖</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  {ebook.title}
                </Text>
                <Text className="text-sm text-muted mt-1">{ebook.author}</Text>
                <Text className="text-xs text-muted mt-2">{ebook.pages} páginas</Text>
              </View>
            </View>

            {/* Price Breakdown */}
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Subtotal</Text>
                <Text className="text-sm font-semibold text-foreground">
                  R$ {(ebook.price / 100).toFixed(2)}
                </Text>
              </View>
              {appliedCoupon && (
                <View className="flex-row justify-between">
                  <Text className="text-sm text-success">Desconto ({appliedCoupon.code})</Text>
                  <Text className="text-sm font-semibold text-success">
                    -R$ {(calculateDiscount() / 100).toFixed(2)}
                  </Text>
                </View>
              )}
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Taxas</Text>
                <Text className="text-sm font-semibold text-foreground">R$ 0,00</Text>
              </View>
              <View className="flex-row justify-between border-t border-border pt-3">
                <Text className="text-base font-bold text-foreground">Total</Text>
                <Text className="text-lg font-bold text-primary">
                  R$ {(Math.max(0, ebook.price - calculateDiscount()) / 100).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>

          {/* Coupon Section */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-3">
            <Text className="text-lg font-semibold text-foreground">Cupom de Desconto</Text>
            {appliedCoupon ? (
              <View className="flex-row items-center justify-between bg-success bg-opacity-10 p-3 rounded-lg border border-success">
                <View>
                  <Text className="text-sm font-semibold text-success">{appliedCoupon.code}</Text>
                  <Text className="text-xs text-success mt-1">
                    Desconto de {appliedCoupon.discountType === "percentage" ? appliedCoupon.discountValue + "%" : "R$ " + (appliedCoupon.discountValue / 100).toFixed(2)}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setAppliedCoupon(null)}>
                  <Text className="text-success font-bold text-lg">✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="gap-2">
                <View className="flex-row gap-2">
                  <View className="flex-1">
                    <RNTextInput
                      placeholder="Digite seu cupom"
                      value={couponCode}
                      onChangeText={(text) => {
                        setCouponCode(text);
                        setCouponError("");
                      }}
                      editable={!validatingCoupon}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderWidth: 1,
                        borderColor: colors.border,
                        borderRadius: 8,
                        color: colors.foreground,
                      }}
                      placeholderTextColor={colors.muted}
                    />
                  </View>
                  <TouchableOpacity
                    className={`px-4 py-2 rounded-lg items-center justify-center ${validatingCoupon ? "bg-muted" : "bg-primary"}`}
                    onPress={handleApplyCoupon}
                    disabled={validatingCoupon}
                  >
                    <Text className="text-white font-semibold text-sm">
                      {validatingCoupon ? "..." : "Aplicar"}
                    </Text>
                  </TouchableOpacity>
                </View>
                {couponError && (
                  <Text className="text-xs text-error">{couponError}</Text>
                )}
              </View>
            )}
          </View>

          {/* User Info */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-3">
            <Text className="text-lg font-semibold text-foreground">Dados da Compra</Text>
            <View className="gap-2">
              <View>
                <Text className="text-xs text-muted">Nome</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {user?.name || "Usuário"}
                </Text>
              </View>
              <View>
                <Text className="text-xs text-muted">Email</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {user?.email || "email@exemplo.com"}
                </Text>
              </View>
            </View>
          </View>

          {/* Payment Method Selection */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Método de Pagamento</Text>

            {/* PagSeguro Option */}
            <TouchableOpacity
              className={`border-2 rounded-lg p-4 flex-row items-center gap-3 ${
                selectedPaymentMethod === "pagseguro"
                  ? "border-primary bg-primary bg-opacity-10"
                  : "border-border"
              }`}
              onPress={() => setSelectedPaymentMethod("pagseguro")}
            >
              <View
                className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
                  selectedPaymentMethod === "pagseguro"
                    ? "border-primary bg-primary"
                    : "border-border"
                }`}
              >
                {selectedPaymentMethod === "pagseguro" && (
                  <Text className="text-white text-xs font-bold">✓</Text>
                )}
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">PagSeguro</Text>
                <Text className="text-xs text-muted mt-1">
                  Cartão de crédito, débito, boleto e mais
                </Text>
              </View>
            </TouchableOpacity>

            {/* Mercado Pago Option */}
            <TouchableOpacity
              className={`border-2 rounded-lg p-4 flex-row items-center gap-3 ${
                selectedPaymentMethod === "mercadopago"
                  ? "border-primary bg-primary bg-opacity-10"
                  : "border-border"
              }`}
              onPress={() => setSelectedPaymentMethod("mercadopago")}
            >
              <View
                className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
                  selectedPaymentMethod === "mercadopago"
                    ? "border-primary bg-primary"
                    : "border-border"
                }`}
              >
                {selectedPaymentMethod === "mercadopago" && (
                  <Text className="text-white text-xs font-bold">✓</Text>
                )}
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">Mercado Pago</Text>
                <Text className="text-xs text-muted mt-1">
                  Cartão, Pix, boleto e carteira digital
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Security Info */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-2">
            <Text className="text-xs font-semibold text-foreground">
              🔒 Segurança Garantida
            </Text>
            <Text className="text-xs text-muted">
              Suas informações de pagamento são criptografadas e processadas de forma segura pelos
              gateways de pagamento certificados.
            </Text>
          </View>

          {/* Checkout Button */}
          <TouchableOpacity
            className={`py-4 rounded-lg items-center ${
              isProcessing ? "bg-muted" : "bg-primary"
            }`}
            onPress={handleCheckout}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Pagar R$ {(Math.max(0, ebook.price - calculateDiscount()) / 100).toFixed(2)}
              </Text>
            )}
          </TouchableOpacity>

          {/* Back Button */}
          <TouchableOpacity
            className="py-3 rounded-lg items-center border border-border"
            onPress={() => router.back()}
            disabled={isProcessing}
          >
            <Text className="text-foreground font-semibold text-base">Cancelar</Text>
          </TouchableOpacity>

          {/* Terms */}
          <View className="items-center gap-2">
            <Text className="text-xs text-muted text-center">
              Ao clicar em "Pagar", você concorda com nossos Termos de Serviço e Política de
              Privacidade
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
