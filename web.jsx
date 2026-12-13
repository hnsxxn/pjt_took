import { ClosetDemo } from './Closet'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
createRoot(document.getElementById('root')).render(
  new URLSearchParams(location.search).has('closet') ? (
    <SafeAreaProvider>
      <ClosetDemo />
    </SafeAreaProvider>
  ) : (
    <App />
  ),
)
