<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-50 to-white">
    <header class="bg-white shadow-md">
      <div class="container mx-auto px-6 py-4 flex items-center justify-between">
        <div>
          <h1 class="text-xl font-bold text-purple-600">Admin Dashboard</h1>
          <p class="text-sm text-gray-600">Welcome, {{ adminData.username }}</p>
        </div>
        <Button @click="emit('logout')" variant="outline" class="gap-2">
          <LogOut class="w-4 h-4" />
          Logout
        </Button>
      </div>
    </header>

    <div class="container mx-auto px-6 py-8">
      <Card class="p-8">
        <h2 class="text-2xl font-bold mb-4">Admin Portal</h2>
        <p class="text-gray-600">
          Admin dashboard with reports, analytics, and employee management will be here...
        </p>
        <p class="text-sm text-gray-500 mt-4">
          TODO: Convert /components/admin-dashboard.tsx to Vue
        </p>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import Card from './ui/Card.vue'
import Button from './ui/Button.vue'
import { LogOut } from 'lucide-vue-next'

interface AdminData {
  username: string
  email: string
}

interface Props {
  adminData: AdminData
}

defineProps<Props>()

const emit = defineEmits<{
  logout: []
}>()
</script>
