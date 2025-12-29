<template>
  <div class="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center p-6">
    <Card class="max-w-md w-full p-8">
      <h1 class="text-2xl font-bold text-green-600 mb-6">Security Guard Login</h1>
      
      <div class="space-y-4">
        <div>
          <Label>Employee ID</Label>
          <Input v-model="employeeId" placeholder="Enter employee ID" class="mt-1" />
        </div>
        
        <div>
          <Label>Password</Label>
          <Input v-model="password" type="password" placeholder="Enter password" class="mt-1" />
        </div>

        <Button 
          @click="handleLogin" 
          class="w-full bg-green-600 hover:bg-green-700"
          :disabled="!employeeId || !password"
        >
          Login
        </Button>

        <Button 
          @click="emit('contactSecurity')" 
          variant="outline"
          class="w-full"
        >
          Contact Security Office
        </Button>
      </div>

      <p class="text-sm text-gray-500 mt-4">
        TODO: Convert /components/security-guard-login.tsx to Vue with full authentication
      </p>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import Card from './ui/Card.vue'
import Button from './ui/Button.vue'
import Input from './ui/Input.vue'
import Label from './ui/Label.vue'

interface GuardData {
  email: string
  first_name: string
  last_name: string
  employee_id: string
  position: string
  contact_number: string
  profile_picture?: string
}

const emit = defineEmits<{
  loginSuccess: [data: GuardData]
  contactSecurity: []
}>()

const employeeId = ref('')
const password = ref('')

const handleLogin = () => {
  // Mock login for testing
  if (employeeId.value === 'guard' && password.value === 'guard') {
    toast.success('Login successful!')
    emit('loginSuccess', {
      email: 'guard@initao.edu',
      first_name: 'Security',
      last_name: 'Guard',
      employee_id: employeeId.value,
      position: 'Security Guard',
      contact_number: '09123456789',
    })
  } else {
    toast.error('Invalid credentials')
  }
}
</script>
