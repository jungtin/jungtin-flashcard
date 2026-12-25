import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'

/* Stop a build that would ship without its Firebase configuration */
function checkEnv(mode: string) {
  const env = loadEnv(mode, process.cwd())
  const missing = readFileSync('.env.example', 'utf8')
    .split('\n')
    .filter((line) => line.startsWith('VITE_'))
    .map((line) => line.trim().split('='))
    /* a placeholder copied from the example counts as missing */
    .filter(([name, placeholder]) => !env[name!] || env[name!] === placeholder)
    .map(([name]) => name)
  if (missing.length) {
    throw new Error(`Missing environment variables (see .env.example): ${missing.join(', ')}`)
  }
}

export default defineConfig(({ command, mode }) => {
  if (command === 'build') checkEnv(mode)

  return {
    plugins: [vue(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
  }
})
