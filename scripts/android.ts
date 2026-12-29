import { execFileSync } from 'node:child_process'

const mobile = 'apps/mobile'
const architecture = process.arch === 'arm64' ? 'arm64-v8a' : 'x86_64'
const env = { ...process.env, NODE_ENV: 'development', ANDROID_SDK_ROOT: process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT }

execFileSync('expo', ['prebuild', '--platform', 'android', '--no-clean', '--no-install'], {
  cwd: mobile, env, stdio: 'inherit'
})
execFileSync('./gradlew', [':app:assembleDebug', `-PreactNativeArchitectures=${architecture}`, '--max-workers=4'], {
  cwd: `${mobile}/android`, env, stdio: 'inherit'
})
