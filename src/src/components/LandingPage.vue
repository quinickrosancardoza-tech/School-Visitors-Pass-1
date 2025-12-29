<template>
  <div class="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100">
    <div class="container mx-auto px-6 py-12">
      <!-- Header -->
      <div class="text-center mb-12">
        <h1 class="text-4xl font-bold text-orange-600 mb-2">Initao College</h1>
        <h2 class="text-2xl text-gray-700">Visitor Pass Management System</h2>
        <p class="text-gray-600 mt-2">Secure, Efficient, Digital</p>
      </div>

      <!-- Portal Cards -->
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        <!-- Visitor Portal -->
        <Card 
          class="p-6 hover:shadow-xl transition-shadow cursor-pointer bg-white border-2 hover:border-orange-400"
          @click="emit('visitorClick')"
        >
          <div class="flex flex-col items-center text-center space-y-4">
            <div class="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
              <Users class="w-8 h-8 text-orange-600" />
            </div>
            <h3 class="text-xl font-semibold">Visitor Pass</h3>
            <p class="text-sm text-gray-600">Request visitor access</p>
            <Button class="w-full bg-orange-600 hover:bg-orange-700">
              Get Visitor Pass
            </Button>
          </div>
        </Card>

        <!-- Employee Portal -->
        <Card 
          class="p-6 hover:shadow-xl transition-shadow cursor-pointer bg-white border-2 hover:border-orange-400"
          @click="emit('employeeLogin')"
        >
          <div class="flex flex-col items-center text-center space-y-4">
            <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Briefcase class="w-8 h-8 text-blue-600" />
            </div>
            <h3 class="text-xl font-semibold">Employee Gate Pass</h3>
            <p class="text-sm text-gray-600">Request gate pass</p>
            <Button class="w-full bg-blue-600 hover:bg-blue-700">
              Employee Login
            </Button>
          </div>
        </Card>

        <!-- Security Guard Portal -->
        <Card 
          class="p-6 hover:shadow-xl transition-shadow cursor-pointer bg-white border-2 hover:border-orange-400"
          @click="emit('securityLogin')"
        >
          <div class="flex flex-col items-center text-center space-y-4">
            <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <Shield class="w-8 h-8 text-green-600" />
            </div>
            <h3 class="text-xl font-semibold">Security Guard</h3>
            <p class="text-sm text-gray-600">Scan & verify passes</p>
            <Button class="w-full bg-green-600 hover:bg-green-700">
              Guard Login
            </Button>
          </div>
        </Card>

        <!-- Admin Portal -->
        <Card 
          class="p-6 hover:shadow-xl transition-shadow cursor-pointer bg-white border-2 hover:border-orange-400"
          @click="emit('adminLogin')"
        >
          <div class="flex flex-col items-center text-center space-y-4">
            <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
              <Settings class="w-8 h-8 text-purple-600" />
            </div>
            <h3 class="text-xl font-semibold">Admin Portal</h3>
            <p class="text-sm text-gray-600">Manage system</p>
            <Button class="w-full bg-purple-600 hover:bg-purple-700">
              Admin Login
            </Button>
          </div>
        </Card>
      </div>

      <!-- System Diagrams -->
      <div class="flex justify-center gap-4 mt-12">
        <Button 
          variant="outline" 
          @click="emit('dfdClick')"
          class="gap-2"
        >
          <FileText class="w-4 h-4" />
          Data Flow Diagram
        </Button>
        <Button 
          variant="outline" 
          @click="emit('erdClick')"
          class="gap-2"
        >
          <Database class="w-4 h-4" />
          ERD Diagram
        </Button>
      </div>

      <!-- Footer -->
      <footer class="text-center mt-12 text-gray-600 text-sm">
        <p>© 2024 Initao College. All rights reserved.</p>
        <p class="mt-1">Visitor Pass Management System v1.0</p>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import Card from './ui/Card.vue'
import Button from './ui/Button.vue'
import { Users, Briefcase, Shield, Settings, FileText, Database } from 'lucide-vue-next'

const emit = defineEmits<{
  visitorClick: []
  employeeLogin: []
  adminLogin: []
  securityLogin: []
  dfdClick: []
  erdClick: []
}>()
</script>
