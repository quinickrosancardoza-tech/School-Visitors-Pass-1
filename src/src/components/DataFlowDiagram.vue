<template>
  <div class="min-h-screen bg-white p-6">
    <Card class="max-w-6xl mx-auto p-8">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-3xl font-bold">Data Flow Diagram</h1>
        <Button @click="emit('back')" variant="outline">
          ← Back to Home
        </Button>
      </div>
      
      <p class="text-gray-600">
        System data flow diagram will be displayed here...
      </p>
      <p class="text-sm text-gray-500 mt-4">
        TODO: Convert /components/data-flow-diagram.tsx to Vue
      </p>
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
