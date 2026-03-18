import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Copy, Check, AlertCircle, Shield, Eye, EyeOff } from 'lucide-react'

interface TwoFactorSetup {
  secret: string
  qrCode: string
  backupCodes: string[]
}

interface TwoFactorStatus {
  enabled: boolean
  createdAt: string
}

export default function TwoFactorAuthPage() {
  const [step, setStep] = useState<'view' | 'setup' | 'verify'>('view')
  const [verificationCode, setVerificationCode] = useState('')
  const [setupData, setSetupData] = useState<TwoFactorSetup | null>(null)
  const [showBackupCodes, setShowBackupCodes] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')

  // Fetch 2FA status
  const { data: twoFactorStatus, isLoading, refetch } = useQuery({
    queryKey: ['twoFactorAuth', 'status'],
    queryFn: async () => {
      const response = await axios.get('/api/admin/2fa/status', { withCredentials: true })
      return response.data as TwoFactorStatus
    },
  })

  // Initialize 2FA setup
  const initSetupMutation = useMutation({
    mutationFn: async () => {
      const response = await axios.post('/api/admin/2fa/setup', {}, { withCredentials: true })
      return response.data as TwoFactorSetup
    },
    onSuccess: (data) => {
      setSetupData(data)
      setStep('setup')
    },
  })

  // Verify and enable 2FA
  const verifyMutation = useMutation({
    mutationFn: async (code: string) => {
      await axios.post('/api/admin/2fa/verify', { code }, { withCredentials: true })
    },
    onSuccess: () => {
      setSuccessMessage('2FA ativado com sucesso!')
      setStep('view')
      setVerificationCode('')
      refetch()
      setTimeout(() => setSuccessMessage(''), 3000)
    },
  })

  // Disable 2FA
  const disableMutation = useMutation({
    mutationFn: async () => {
      await axios.post('/api/admin/2fa/disable', {}, { withCredentials: true })
    },
    onSuccess: () => {
      setSuccessMessage('2FA desativado')
      setStep('view')
      refetch()
      setTimeout(() => setSuccessMessage(''), 3000)
    },
  })

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  if (isLoading) {
    return <div className="p-8">Carregando...</div>
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Shield size={32} className="text-blue-600" />
          Autenticação de Dois Fatores (2FA)
        </h1>
        <p className="text-gray-600 mt-2">Proteja sua conta com autenticação de dois fatores usando TOTP</p>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
          {successMessage}
        </div>
      )}

      {/* Status View */}
      {step === 'view' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Status do 2FA</h2>
              {twoFactorStatus?.enabled ? (
                <p className="text-green-600 mt-1 flex items-center gap-2">
                  <Check size={18} />
                  2FA está ativado desde {new Date(twoFactorStatus.createdAt).toLocaleDateString('pt-BR')}
                </p>
              ) : (
                <p className="text-yellow-600 mt-1 flex items-center gap-2">
                  <AlertCircle size={18} />
                  2FA não está ativado
                </p>
              )}
            </div>
            {twoFactorStatus?.enabled ? (
              <button
                onClick={() => disableMutation.mutate()}
                disabled={disableMutation.isPending}
                className="px-6 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 disabled:opacity-50 transition"
              >
                {disableMutation.isPending ? 'Desativando...' : 'Desativar 2FA'}
              </button>
            ) : (
              <button
                onClick={() => initSetupMutation.mutate()}
                disabled={initSetupMutation.isPending}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {initSetupMutation.isPending ? 'Preparando...' : 'Ativar 2FA'}
              </button>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>O que é 2FA?</strong> A autenticação de dois fatores adiciona uma camada extra de segurança à sua conta. 
              Além da senha, você precisará inserir um código de 6 dígitos gerado por um aplicativo autenticador (como Google Authenticator ou Authy).
            </p>
          </div>
        </div>
      )}

      {/* Setup Step 1: Display QR Code */}
      {step === 'setup' && setupData && (
        <div className="bg-white rounded-lg shadow p-6 max-w-md mx-auto">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Configurar 2FA</h2>

          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-4">
              1. Escaneie este código QR com seu aplicativo autenticador (Google Authenticator, Authy, Microsoft Authenticator, etc.)
            </p>
            <div className="bg-gray-100 p-4 rounded-lg flex justify-center">
              <img 
                src={setupData.qrCode} 
                alt="QR Code" 
                className="w-48 h-48"
              />
            </div>
          </div>

          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-2">
              Ou insira manualmente este código:
            </p>
            <div className="bg-gray-100 p-4 rounded-lg font-mono text-center break-all">
              {setupData.secret}
            </div>
          </div>

          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800 font-semibold mb-2">⚠️ Códigos de Backup</p>
            <p className="text-sm text-yellow-700 mb-3">
              Guarde estes códigos em um local seguro. Você pode usá-los para acessar sua conta se perder acesso ao seu autenticador.
            </p>
            <button
              onClick={() => setShowBackupCodes(!showBackupCodes)}
              className="flex items-center gap-2 text-yellow-700 hover:text-yellow-900 font-medium"
            >
              {showBackupCodes ? <EyeOff size={18} /> : <Eye size={18} />}
              {showBackupCodes ? 'Ocultar' : 'Mostrar'} Códigos de Backup
            </button>
            {showBackupCodes && (
              <div className="mt-3 space-y-2">
                {setupData.backupCodes.map((code, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white p-2 rounded border border-yellow-200">
                    <code className="font-mono text-sm">{code}</code>
                    <button
                      onClick={() => handleCopyCode(code)}
                      className="p-1 hover:bg-yellow-100 rounded transition"
                    >
                      {copiedCode === code ? (
                        <Check size={16} className="text-green-600" />
                      ) : (
                        <Copy size={16} className="text-gray-600" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setStep('verify')}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Próximo: Verificar Código
          </button>
        </div>
      )}

      {/* Setup Step 2: Verify Code */}
      {step === 'verify' && (
        <div className="bg-white rounded-lg shadow p-6 max-w-md mx-auto">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Verificar Código</h2>

          <p className="text-sm text-gray-600 mb-4">
            Insira o código de 6 dígitos do seu aplicativo autenticador:
          </p>

          <input
            type="text"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            maxLength={6}
            className="w-full px-4 py-3 text-center text-2xl tracking-widest border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-6"
          />

          <div className="flex gap-3">
            <button
              onClick={() => setStep('setup')}
              className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              Voltar
            </button>
            <button
              onClick={() => verifyMutation.mutate(verificationCode)}
              disabled={verificationCode.length !== 6 || verifyMutation.isPending}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {verifyMutation.isPending ? 'Verificando...' : 'Ativar 2FA'}
            </button>
          </div>

          {verifyMutation.isError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              Código inválido. Tente novamente.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
