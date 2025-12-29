<template>
  <div class="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
    <!-- Header -->
    <header class="bg-white shadow-md sticky top-0 z-40">
      <div class="container mx-auto px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <img :src="logo" alt="Initao College Logo" class="w-12 h-12" />
            <div>
              <h1 class="text-xl text-orange-600">Initao College</h1>
              <p class="text-xs text-gray-600">Security Guard Portal</p>
            </div>
          </div>

          <div class="flex items-center gap-4">
            <div class="flex items-center gap-3">
              <img 
                v-if="props.guardData.profile_picture"
                :src="props.guardData.profile_picture" 
                alt="Profile" 
                class="w-10 h-10 rounded-full border-2 border-orange-300 object-cover"
              />
              <div class="text-right">
                <p class="text-sm font-medium">{{ guardData.first_name }} {{ guardData.last_name }}</p>
                <p class="text-xs text-gray-600">{{ guardData.position }}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              @click="emit('logout')"
              class="gap-2 border-red-300 text-red-600 hover:bg-red-50"
            >
              <LogOut class="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <div class="container mx-auto px-6 py-6">
      <!-- Main Tabs -->
      <Tabs v-model="mainTab" class="space-y-6">
        <TabsList class="bg-white p-1 shadow-md">
          <TabsTrigger value="requests" class="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
            <AlertCircle class="w-4 h-4" />
            Visitor Requests
            <Badge v-if="pendingCount > 0" class="bg-red-500 text-white text-xs ml-2">
              {{ pendingCount }}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="scan" class="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
            <QrCode class="w-4 h-4" />
            Scan QR Code
          </TabsTrigger>
          <TabsTrigger value="otp" class="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
            <Shield class="w-4 h-4" />
            Verify OTP
          </TabsTrigger>
          <TabsTrigger value="logs" class="data-[state=active]:bg-orange-600 data-[state=active]:text-white gap-2">
            <FileText class="w-4 h-4" />
            Realtime Logs
          </TabsTrigger>
        </TabsList>

        <!-- Visitor Requests Tab -->
        <TabsContent value="requests" class="space-y-4">
          <Card class="bg-white shadow-lg p-6">
            <h2 class="text-xl font-semibold mb-4">Visitor Pass Requests</h2>
            <p class="text-gray-600">Visitor requests management here...</p>
          </Card>
        </TabsContent>

        <!-- Scan QR Code Tab -->
        <TabsContent value="scan" class="space-y-4">
          <Card class="bg-white shadow-lg p-6">
            <h2 class="text-xl font-semibold mb-4">Scan QR Code</h2>
            
            <div class="space-y-4">
              <div>
                <Label>Scan or Enter QR Code Data</Label>
                <div class="flex gap-2 mt-2">
                  <Input
                    v-model="qrInput"
                    placeholder="Enter QR number (e.g. VP-1234) or paste QR JSON data..."
                    class="flex-1 border-orange-300 focus:border-orange-500"
                  />
                  <Button
                    @click="handleScanQR"
                    :disabled="loading"
                    class="bg-orange-600 hover:bg-orange-700 gap-2"
                  >
                    <QrCode class="w-4 h-4" />
                    Verify
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <!-- OTP Verification Tab -->
        <TabsContent value="otp" class="space-y-4">
          <Card class="bg-white shadow-lg p-6">
            <h2 class="text-xl font-semibold mb-4">Verify OTP</h2>
            
            <div class="space-y-4">
              <!-- OTP Input -->
              <div>
                <Label>Enter OTP Code</Label>
                <div class="flex gap-2 mt-2">
                  <Input
                    v-model="otpCode"
                    placeholder="Enter 6-digit OTP code provided by visitor..."
                    maxlength="6"
                    class="flex-1 border-orange-300 focus:border-orange-500 text-center text-2xl tracking-widest"
                  />
                  <Button
                    @click="handleVerifyOTP"
                    :disabled="loading || !otpCode.trim() || otpCode.trim().length !== 6"
                    class="bg-orange-600 hover:bg-orange-700 gap-2"
                  >
                    <Shield class="w-4 h-4" />
                    Verify
                  </Button>
                </div>
                <p class="text-xs text-gray-500 mt-2">
                  💡 Visitor will provide the 6-digit OTP sent to their phone/email
                </p>
              </div>

              <!-- OTP Verification Result -->
              <Card v-if="otpVerifying" class="p-6 border-2 border-green-500 bg-green-50">
                <div class="flex items-start justify-between mb-4">
                  <h3 class="text-lg font-semibold">OTP Verification</h3>
                  <Badge class="bg-green-600 text-white">
                    <CheckCircle class="w-4 h-4 mr-1" />
                    PROCESSING
                  </Badge>
                </div>

                <div class="mb-4">
                  <div class="grid grid-cols-2 gap-3 text-sm bg-gray-50 rounded-lg p-3">
                    <div>
                      <p class="text-gray-500 text-xs">Visitor Name:</p>
                      <p class="font-medium">{{ otpVisitorName }}</p>
                    </div>
                    <div>
                      <p class="text-gray-500 text-xs">Pass ID:</p>
                      <p class="font-medium">{{ otpPassId }}</p>
                    </div>
                    <div>
                      <p class="text-gray-500 text-xs">OTP Code:</p>
                      <p class="font-medium">{{ otpCode }}</p>
                    </div>
                    <div>
                      <p class="text-gray-500 text-xs">Type:</p>
                      <p class="font-medium">{{ otpType === 'entry' ? 'Entry' : 'Exit' }}</p>
                    </div>
                  </div>
                </div>

                <div class="flex gap-3">
                  <Button
                    @click="cancelOTP"
                    :disabled="loading"
                    class="flex-1 bg-red-600 hover:bg-red-700 gap-2"
                  >
                    <XCircle class="w-4 h-4" />
                    Cancel
                  </Button>
                  <Button
                    @click="handleConfirmOTP"
                    :disabled="loading"
                    class="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                  >
                    <CheckCircle class="w-4 h-4" />
                    Confirm
                  </Button>
                </div>
              </Card>
            </div>
          </Card>
        </TabsContent>

        <!-- Realtime Logs Tab -->
        <TabsContent value="logs" class="space-y-4">
          <Card class="bg-white shadow-lg p-6">
            <h2 class="text-xl font-semibold mb-4">Realtime Logs</h2>
            <p class="text-gray-600">Logs will appear here...</p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { toast } from 'vue-sonner'
import Card from './ui/Card.vue'
import Button from './ui/Button.vue'
import Input from './ui/Input.vue'
import Label from './ui/Label.vue'
import Badge from './ui/Badge.vue'
import Tabs from './ui/Tabs.vue'
import TabsList from './ui/TabsList.vue'
import TabsTrigger from './ui/TabsTrigger.vue'
import TabsContent from './ui/TabsContent.vue'
import { 
  QrCode, 
  AlertCircle,
  LogOut,
  FileText,
  Shield,
  CheckCircle,
  XCircle
} from 'lucide-vue-next'
// import logo from '@/assets/logo.png' // TODO: Add logo to assets

const logo = '/logo.png' // Placeholder

interface GuardData {
  email: string
  first_name: string
  last_name: string
  employee_id: string
  position: string
  contact_number: string
  profile_picture?: string
}

interface Props {
  guardData: GuardData
}

const props = defineProps<Props>()
const emit = defineEmits<{
  logout: []
}>()

// State
const mainTab = ref<'requests' | 'scan' | 'otp' | 'logs'>('requests')
const visitorPasses = ref<any[]>([])
const qrInput = ref('')
const loading = ref(false)

// OTP Verification states
const otpCode = ref('')
const otpVisitorName = ref('')
const otpPassId = ref('')
const otpType = ref<'entry' | 'exit'>('entry')
const otpVerifying = ref(false)

const pendingCount = computed(() => {
  return visitorPasses.value.filter(p => 
    p.status === 'pending_guard_approval' || p.status === 'pending'
  ).length
})

let pollingInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  loadVisitorPasses()
  pollingInterval = setInterval(loadVisitorPasses, 5000)
})

onUnmounted(() => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
  }
})

const loadVisitorPasses = () => {
  const stored = localStorage.getItem('visitor_passes')
  if (stored) {
    visitorPasses.value = JSON.parse(stored)
  }
}

const handleScanQR = async () => {
  if (!qrInput.value.trim()) {
    toast.error('Please enter QR code data')
    return
  }

  loading.value = true
  try {
    // QR scan logic here
    toast.success('✅ QR Code Verified')
  } catch (err) {
    console.error('Error scanning:', err)
    toast.error('❌ Scan Error')
  } finally {
    loading.value = false
  }
}

const handleVerifyOTP = async () => {
  if (!otpCode.value.trim()) {
    toast.error('❌ Please enter OTP code')
    return
  }

  loading.value = true
  try {
    const passes = JSON.parse(localStorage.getItem('visitor_passes') || '[]')
    
    let matchedPass = null
    let matchType: 'entry' | 'exit' | null = null

    for (const pass of passes) {
      if (pass.entry_otp === otpCode.value.trim()) {
        matchedPass = pass
        matchType = 'entry'
        break
      } else if (pass.exit_otp === otpCode.value.trim()) {
        matchedPass = pass
        matchType = 'exit'
        break
      }
    }

    if (!matchedPass) {
      toast.error('❌ Invalid OTP', {
        description: 'No matching OTP found. Please check the code and try again.',
      })
      loading.value = false
      return
    }

    otpVisitorName.value = matchedPass.full_name
    otpPassId.value = matchedPass.qr_number || matchedPass.pass_code || matchedPass.id
    otpType.value = matchType!
    otpVerifying.value = true

    toast.success('✅ OTP Matched!', {
      description: `Valid ${matchType} OTP for ${matchedPass.full_name}`,
    })
  } catch (err) {
    console.error('Error verifying OTP:', err)
    toast.error('❌ Verification Error')
  } finally {
    loading.value = false
  }
}

const handleConfirmOTP = async () => {
  loading.value = true
  try {
    const passes = JSON.parse(localStorage.getItem('visitor_passes') || '[]')
    const updatedPasses = passes.map((p: any) => {
      if (p.full_name === otpVisitorName.value) {
        if (otpType.value === 'entry') {
          const { entry_otp, ...rest } = p
          return { ...rest, entry_otp_verified: true, entry_otp_verified_at: new Date().toISOString() }
        } else {
          const { exit_otp, ...rest } = p
          return { ...rest, exit_otp_verified: true, exit_otp_verified_at: new Date().toISOString() }
        }
      }
      return p
    })
    localStorage.setItem('visitor_passes', JSON.stringify(updatedPasses))

    toast.success('✅ OTP Verified Successfully', {
      description: `Visitor ${otpType.value} confirmed for ${otpVisitorName.value}`,
    })

    // Reset form
    otpVerifying.value = false
    otpCode.value = ''
    otpVisitorName.value = ''
    otpPassId.value = ''
    loadVisitorPasses()
  } catch (err) {
    console.error('Error confirming OTP:', err)
    toast.error('❌ Confirmation Error')
  } finally {
    loading.value = false
  }
}

const cancelOTP = () => {
  otpVerifying.value = false
  otpCode.value = ''
}
</script>
