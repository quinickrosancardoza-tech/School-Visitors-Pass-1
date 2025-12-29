<template>
  <div class="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center p-6">
    <Card class="max-w-md w-full p-8">
      <h1 class="text-2xl font-bold text-green-600 mb-6">Contact Security Office</h1>
      
      <div class="space-y-4">
        <p class="text-gray-600">
          For account assistance, please contact the Security Office:
        </p>
        
        <div class="bg-green-50 p-4 rounded-lg">
          <p class="font-semibold">Security Office</p>
          <p class="text-sm">Phone: (123) 456-7890</p>
          <p class="text-sm">Email: security@initao.edu</p>
        </div>

        <Button 
          @click="emit('back')" 
          variant="outline"
          class="w-full"
        >
          ← Back to Login
        </Button>
      </div>
    </Card>
  </div>
</template>

<script setup lang="ts">
import Card from './ui/Card.vue'
import Button from './ui/Button.vue'

const emit = defineEmits<{
  back: []
}>()
</script>
