import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const mobile = 'apps/mobile'
const ios = join(mobile, 'ios')
const support = join(ios, 'Pods/Target Support Files/RNScreens')
const uiKit = '#import <UIKit/UIKit.h>'
const end = 'FOUNDATION_EXPORT double RNScreensVersionNumber;'

function adaptHeader(name: 'prefix.pch' | 'umbrella.h') {
  const path = join(support, `RNScreens-${name}`)
  const source = readFileSync(path, 'utf8')
  if (source.includes('#undef __IPHONE_27_0')) return

  const umbrella = name === 'umbrella.h'
  if (!source.includes(uiKit) || (umbrella && !source.includes(end))) throw new Error(`Check ${path} before building.`)

  const push = umbrella ? '\n#pragma push_macro("__IPHONE_27_0")' : ''
  const pop = '#ifdef __OBJC__\n#pragma pop_macro("__IPHONE_27_0")\n#endif\n'
  const content = source.replace(uiKit, `${uiKit}${push}\n#undef __IPHONE_27_0`)
  writeFileSync(path, umbrella ? content.replace(end, pop + end) : content)
}

function useCompatibleScreens() {
  const xcode = execFileSync('xcodebuild', ['-version'], { encoding: 'utf8' })
  const screens = JSON.parse(readFileSync('node_modules/react-native-screens/package.json', 'utf8'))
  if (!xcode.includes('Build version 27A5209h') || screens.version !== '4.31.0') return

  console.log('Xcode 27A5209h: using the iOS 26 navigation APIs in RNScreens.')
  adaptHeader('prefix.pch')
  adaptHeader('umbrella.h')
}

execFileSync('expo', ['prebuild', '--platform', 'ios', '--no-clean', '--no-install'], { cwd: mobile, stdio: 'inherit' })
execFileSync('pod', ['install'], { cwd: ios, stdio: 'inherit' })
useCompatibleScreens()
execFileSync('expo', [
  'run:ios', '--device', 'generic', '--no-install', '--no-bundler', '--output', 'ios/build/simulator'
], { cwd: mobile, stdio: 'inherit' })
