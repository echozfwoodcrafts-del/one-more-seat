import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({build:{assetsInlineLimit:(file)=>file.endsWith('.png')},plugins:[vue()],base:'./'})
