<template>
  <div>
    <Toaster position="top-right" :rich-colors="true" />
    
    <!-- Landing Page -->
    <LandingPage
      v-if="mode === 'landing'"
      @visitor-click="mode = 'visitor'"
      @employee-login="mode = 'employee'"
      @admin-login="mode = 'admin-login'"
      @security-login="mode = 'security-login'"
      @dfd-click="mode = 'dfd'"
      @erd-click="mode = 'erd'"
    />

    <!-- Visitor Pass -->
    <div v-else-if="mode === 'visitor'">
      <div class="fixed top-4 left-4 z-50">
        <Button
          @click="handleBackToLanding"
          variant="outline"
          size="sm"
          class="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
        >
          ← Back to Home
        </Button>
      </div>
      <VisitorPassLanding />
    </div>

    <!-- Employee System -->
    <div v-else-if="mode === 'employee'">
      <div class="fixed top-4 left-4 z-50">
        <Button
          @click="handleBackToLanding"
          variant="outline"
          size="sm"
          class="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
        >
          ← Back to Home
        </Button>
      </div>
      <EmployeeSystem />
    </div>

    <!-- Admin Login -->
    <div v-else-if="mode === 'admin-login'">
      <div class="fixed top-4 left-4 z-50">
        <Button
          @click="handleBackToLanding"
          variant="outline"
          size="sm"
          class="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
        >
          ← Back to Home
        </Button>
      </div>
      <AdminLogin @login-success="handleAdminLogin" />
    </div>

    <!-- Admin Dashboard -->
    <AdminDashboard
      v-else-if="mode === 'admin' && adminData"
      :admin-data="adminData"
      @logout="handleAdminLogout"
    />

    <!-- Security Guard Login -->
    <div v-else-if="mode === 'security-login'">
      <div class="fixed top-4 left-4 z-50">
        <Button
          @click="handleBackToLanding"
          variant="outline"
          size="sm"
          class="bg-white shadow-md opacity-30 hover:opacity-100 transition-opacity duration-300"
        >
          ← Back to Home
        </Button>
      </div>
      <SecurityGuardLogin 
        @login-success="handleGuardLogin"
        @contact-security="mode = 'security-contact'"
      />
    </div>

    <!-- Security Guard Portal -->
    <GuardPortalFinal
      v-else-if="mode === 'security' && guardData"
      :guard-data="guardData"
      @logout="handleGuardLogout"
    />

    <!-- Security Office Contact -->
    <SecurityOfficeContact
      v-else-if="mode === 'security-contact'"
      @back="mode = 'security-login'"
    />

    <!-- Data Flow Diagram -->
    <DataFlowDiagram
      v-else-if="mode === 'dfd'"
      @back="handleBackToLanding"
    />

    <!-- ERD Diagram -->
    <ERDDiagram
      v-else-if="mode === 'erd'"
      @back="handleBackToLanding"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Toaster } from 'vue-sonner'
import LandingPage from './components/LandingPage.vue'
import VisitorPassLanding from './components/VisitorPassLanding.vue'
import EmployeeSystem from './components/EmployeeSystem.vue'
import AdminLogin from './components/AdminLogin.vue'
import AdminDashboard from './components/AdminDashboard.vue'
import SecurityGuardLogin from './components/SecurityGuardLogin.vue'
import GuardPortalFinal from './components/GuardPortalFinal.vue'
import SecurityOfficeContact from './components/SecurityOfficeContact.vue'
import DataFlowDiagram from './components/DataFlowDiagram.vue'
import ERDDiagram from './components/ERDDiagram.vue'
import Button from './components/ui/Button.vue'

interface GuardData {
  email: string
  first_name: string
  last_name: string
  employee_id: string
  position: string
  contact_number: string
  profile_picture?: string
}

interface AdminData {
  username: string
  email: string
}

const mode = ref<'landing' | 'visitor' | 'employee' | 'admin-login' | 'admin' | 'security-login' | 'security' | 'security-contact' | 'dfd' | 'erd'>('landing')
const adminData = ref<AdminData | null>(null)
const guardData = ref<GuardData | null>(null)

const handleAdminLogin = (data: AdminData) => {
  adminData.value = data
  mode.value = 'admin'
}

const handleAdminLogout = () => {
  adminData.value = null
  mode.value = 'landing'
}

const handleGuardLogin = (data: GuardData) => {
  guardData.value = data
  mode.value = 'security'
}

const handleGuardLogout = () => {
  guardData.value = null
  mode.value = 'landing'
}

const handleBackToLanding = () => {
  mode.value = 'landing'
}
</script>
