<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-50 to-white flex items-center justify-center p-6">
    <Card class="max-w-md w-full p-8">
      <h1 class="text-2xl font-bold text-purple-600 mb-6">Admin Login</h1>
      
      <div class="space-y-4">
        <div>
          <Label>Username</Label>
          <Input v-model="username" placeholder="Enter admin username" class="mt-1" />
        </div>
        
        <div>
          <Label>Password</Label>
          <Input v-model="password" type="password" placeholder="Enter password" class="mt-1" />
        </div>

        <Button 
          @click="handleLogin" 
          class="w-full bg-purple-600 hover:bg-purple-700"
          :disabled="!username || !password"
        >
          Login
        </Button>
      </div>

      <p class="text-sm text-gray-500 mt-4">
        TODO: Convert /components/admin-login.tsx to Vue with full authentication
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

const emit = defineEmits<{
  loginSuccess: [data: { username: string; email: string }]
}>()

const username = ref('')
const password = ref('')

const handleLogin = () => {
  // Mock login for now
  if (username.value === 'admin' && password.value === 'admin') {
    toast.success('Login successful!')
    emit('loginSuccess', {
      username: username.value,
      email: 'admin@initao.edu',
    })
  } else {
    toast.error('Invalid credentials')
  }
}
</script>
