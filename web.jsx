import { Forest } from './Forest'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
createRoot(document.getElementById('root')).render(
  new URLSearchParams(location.search).has('forest') ? (
    <SafeAreaProvider>
      <Forest demo close={() => location.assign('/?embedded')} />
    </SafeAreaProvider>
  ) : (
    <App />
  ),
)
